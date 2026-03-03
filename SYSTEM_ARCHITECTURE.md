# Analisis Arsitektur Sistem ERP (Sales Module)

Dokumen ini menjelaskan secara detail implementasi sistem Middleware,
Authentication, Authorization (Permission), Multi-tenancy, dan Integration pada
modul ERP Sales Backend.

## 1. Middleware System

Sistem middleware diimplementasikan dalam kelas `Middleware` yang berlokasi di
`helpers/utility/middleware.ts`. Middleware ini berfungsi sebagai gerbang utama
untuk setiap request yang masuk ke endpoint yang diproteksi.

### Alur Kerja Middleware:

1.  **Ekstraksi Token**: Middleware mengambil token JWT dari header
    `Authorization` (format: `Bearer <token>`).
2.  **Validasi Token**: Token diverifikasi menggunakan `JWT_SECRET` melalui
    method `translateJWT`.
3.  **Parsring Payload**: Jika valid, payload token (user info, tenant, role)
    diekstrak.
4.  **Context Injection**: Informasi penting dari token disuntikkan kembali ke
    dalam request headers agar dapat diakses oleh layer selanjutnya
    (Controller/Service/Repository):
    - `user_id`
    - `tenant_id`
    - `role_id`
    - `user_username`
5.  **Resource Identification**: Middleware mengecek header `x-router` untuk
    mengetahui resource apa yang sedang diakses (misal: 'customer'). Header ini
    biasanya diset oleh wrapper `AuthMiddleware` sebelum memanggil logic utama.
6.  **Authorization Check**: Melakukan pengecekan permission ke layanan
    eksternal (`ERP Access Management`) berdasarkan HTTP Method:
    - `GET` -> membutuhkan permission `can_read_all`
    - `POST` -> membutuhkan permission `can_create`
    - `PUT` -> membutuhkan permission `can_update`
    - `DELETE` -> membutuhkan permission `can_delete`

## 2. Authentication (Auth)

Authentication sepenuhnya berbasis **JWT (JSON Web Token)**. Sistem tidak
menyimpan session di database (stateless), melainkan bergantung pada validitas
token yang dikirimkan client.

- **Lokasi**: `helpers/utility/middleware.ts`
- **Mekanisme**:
  - Setiap request harus menyertakan header `Authorization`.
  - Sistem menolak request tanpa token atau dengan token yang tidak valid
    (Expired/Tampered).
  - Jika valid, identitas pengguna (`user_id`, `username`) dijamin keasliannya
    oleh signature JWT.

## 3. Permission System

Sistem permission bersifat **Centralized** dan **Role-Based Access Control
(RBAC)**. Alih-alih menyimpan logic permission di local database modul ini,
sistem melakukan delegasi pengecekan ke microservice lain.

- **Integrasi**: Menggunakan `checkPermissions` dari
  `data-access/integrations/erpAccessManagement.integration.ts`.
- **Endpoint**: POST `/permission/check` ke layanan `erpAccessManagementAPI`.
- **Parameter**: Mengirimkan `action` (misal: `can_create`) dan `router`
  (resource name).
- **Logika**:
  - Jika service access management mengembalikan `true`, request dilanjutkan.
  - Jika `false`, request ditolak dengan status 401/403.

## 4. Multi-Tenancy System

Sistem ini menerapkan **Database-per-Schema** atau **Shared-Database dengan
Column-Based Isolation** (terlihat lebih condong ke column-based isolation
berdasarkan code repository). Isolasi data antar tenant dijamin di level **Data
Access Layer**.

### Implementasi di `BaseRepository` (`data-access/utility/base.repository.ts`):

Semua repository mewarisi `BaseRepository`, yang secara otomatis menangani
filter tenant.

1.  **Ekstraksi Tenant ID**:
    - Diambil dari header `tenant_id` yang sebelumnya disuntikkan oleh
      Middleware.
2.  **Query Filtering (`extractGetInfo`)**:
    - **Super Admin Bypass**: Jika `role_id === 1`, filter tenant diabaikan
      (bisa melihat semua data).
    - **Tenant Isolation**: Untuk role lain, query otomatis ditambahkan clause
      `WHERE`:
      ```javascript
      tenant_id: { [Op.or]: [tenant_id, 1] }
      ```
      _Note: Angka 1 kemungkinan merepresentasikan 'System Tenant' atau data
      shared._
3.  **Validasi Model**:
    - Sistem mengecek apakah model yang di-query memiliki kolom `tenant_id`
      (`'tenant_id' in this.model.getAttributes()`). Jika tidak, filter tenant
      tidak diaplikasikan.
4.  **Write Operations (Create/Update/Delete)**:
    - Saat `create`, `tenant_id` otomatis diisi.
    - Saat `update`/`delete`, sistem memastikan hanya data milik tenant yang
      bersangkutan (atau system) yang bisa dimodifikasi.

## 5. Integration System

Integrasi antar microservice dikelola secara terpusat di
`data-access/integrations/index.ts`. Pola yang digunakan adalah **Service
Factory pattern using Axios**.

- **Service Clients**: Terdapat instance `axios` yang telah dikonfigurasi untuk
  setiap layanan eksternal:
  - `inventoryAPI`
  - `manufacturingAPI`
  - `generalLedgerAPI`
  - `userManagementApi`, dll.
- **Service Discovery**: Base URL untuk setiap layanan diambil dari Environment
  Variables (`process.env.BASE_URL_*`).
- **Auth Propagation**: Untuk request yang membutuhkan konteks user (seperti
  `inventoryAPI` atau `userManagementApi`), factory function menerima object
  `req` dan otomatis meneruskan header `Authorization` dari request asli.
  ```typescript
  export const inventoryAPI = (req: Request) =>
    axios.create({
      baseURL: process.env.BASE_URL_INVENTORY,
      headers: {
        Authorization: req.headers.authorization, // Meneruskan token
      },
    });
  ```
  Ini memastikan bahwa layanan downstream mengetahui siapa user yang melakukan
  request dan tenant mana yang sedang aktif.
