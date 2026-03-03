'use client';

import { FileText, Image as ImageIcon, Upload, X } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useGetSignature } from '@/hooks/general_ledger/new/cloudinary/useGetSignature';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

import { JournalDocumentProperty } from '@/helpers/utils/general_ledger/journal';

// ============================================================================
// TYPES
// ============================================================================

interface DocumentUploadSectionProps {
  documents: JournalDocumentProperty[];
  onChange: (documents: JournalDocumentProperty[]) => void;
  disabled?: boolean;
}

// ============================================================================
// COMPONENT
// ============================================================================

export function DocumentUploadSection({
  documents,
  onChange,
  disabled = false,
}: DocumentUploadSectionProps) {
  const { t } = useTranslation();
  const [uploading, setUploading] = useState(false);

  // Get signature query -  will refetch when called
  const { refetch: refetchSignature } = useGetSignature({ folder: 'journals' });

  // --------------------------------------------------------------------------
  // UPLOAD HANDLER
  // --------------------------------------------------------------------------

  const handleFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;

      setUploading(true);

      try {
        // Step 1: Get Cloudinary signature
        const {
          data: signature,
          isError,
          error: signatureError,
        } = await refetchSignature();

        if (isError || !signature) {
          // eslint-disable-next-line no-console
          console.error('Signature fetch failed:', signatureError);
          throw new Error('Failed to get upload signature');
        }

        // Step 2: Upload files to Cloudinary in parallel
        const uploadPromises = Array.from(files).map(async file => {
          // Prepare FormData
          const formData = new FormData();
          formData.append('file', file);
          formData.append('api_key', signature.api_key);
          formData.append('timestamp', signature.timestamp.toString());
          formData.append('signature', signature.signature);
          formData.append('folder', signature.folder || 'journals');

          // Upload to Cloudinary
          const response = await fetch(signature.upload_url, {
            method: 'POST',
            body: formData,
          });

          if (!response.ok) {
            throw new Error(`Upload failed for ${file.name}`);
          }

          const cloudinaryData = await response.json();

          // Determine file type helpers
          const isImage = file.type.startsWith('image/');
          const isPdf = file.type === 'application/pdf';

          // Create document property
          const newDoc: JournalDocumentProperty = {
            cloudinary_public_id: cloudinaryData.public_id,
            cloudinary_url: cloudinaryData.secure_url,
            original_filename: file.name,
            file_type: file.type,
            file_size: file.size,
            file_size_kb: Math.round(file.size / 1024),
            description: '',
            sequence: documents.length + 1,
            is_image: isImage,
            is_pdf: isPdf,
            _file: file, // Keep reference for preview
          };

          return newDoc;
        });

        // Wait for all uploads
        const newDocuments = await Promise.all(uploadPromises);

        // Re-sequence all documents
        const updatedDocuments = [...documents, ...newDocuments].map(
          (doc, index) => ({
            ...doc,
            sequence: index + 1,
          }),
        );

        onChange(updatedDocuments);
        toast.success(`${newDocuments.length} file(s) uploaded successfully`);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Upload error:', error);
        toast.error('Failed to upload files. Please try again.');
      } finally {
        setUploading(false);
        // Reset input
        event.target.value = '';
      }
    },
    [documents, onChange, refetchSignature],
  );

  // --------------------------------------------------------------------------
  // REMOVE HANDLER
  // --------------------------------------------------------------------------

  const handleRemove = useCallback(
    (index: number) => {
      const updatedDocuments = documents
        .filter((_, i) => i !== index)
        .map((doc, i) => ({
          ...doc,
          sequence: i + 1,
        }));

      onChange(updatedDocuments);
      toast.success('Document removed');
    },
    [documents, onChange],
  );

  // --------------------------------------------------------------------------
  // UPDATE DESCRIPTION
  // --------------------------------------------------------------------------

  const handleDescriptionChange = useCallback(
    (index: number, description: string) => {
      const updatedDocuments = documents.map((doc, i) =>
        i === index ? { ...doc, description } : doc,
      );
      onChange(updatedDocuments);
    },
    [documents, onChange],
  );

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  return (
    <div className='space-y-4'>
      {/* Upload Button */}
      <div>
        <div className='mt-2'>
          <Input
            id='document-upload'
            type='file'
            multiple
            accept='.pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx'
            onChange={handleFileChange}
            disabled={disabled || uploading}
            className='hidden'
          />
          <Label htmlFor='document-upload'>
            <div className='flex cursor-pointer items-center gap-2 rounded-lg border-2 border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center transition-colors hover:border-primary hover:bg-primary/5 dark:border-stone-700 dark:bg-stone-900'>
              <div className='mx-auto flex flex-col items-center gap-2'>
                <Upload className='h-8 w-8 text-muted-foreground' />
                <p className='text-sm font-medium text-foreground'>
                  {uploading
                    ? t('uploading')
                    : t('click_to_upload_or_drag_and_drop')}
                </p>
                <p className='text-xs text-muted-foreground'>
                  PDF, JPG, PNG, DOC, DOCX, XLS, XLSX (max 50MB)
                </p>
              </div>
            </div>
          </Label>
        </div>
      </div>

      {/* Document List */}
      {documents.length > 0 && (
        <div className='space-y-3'>
          <div className='flex items-center justify-between'>
            <Label className='text-sm font-semibold text-foreground'>
              {t('uploaded_documents')}
            </Label>
            <Badge variant='secondary' className='font-mono text-xs'>
              {documents.length} {documents.length === 1 ? 'file' : 'files'}
            </Badge>
          </div>

          <div className='space-y-2'>
            {documents.map((doc, index) => (
              <div
                key={index}
                className='group relative flex items-start gap-3 rounded-lg border border-stone-200 bg-white p-3 transition-all hover:border-primary/50 hover:shadow-sm dark:border-stone-800 dark:bg-stone-950'
              >
                {/* File Icon */}
                <div className='mt-1 flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-primary/10'>
                  {doc.is_image ? (
                    <ImageIcon className='h-5 w-5 text-primary' />
                  ) : (
                    <FileText className='h-5 w-5 text-primary' />
                  )}
                </div>

                {/* File Info */}
                <div className='flex-1 space-y-2'>
                  <div className='flex items-start justify-between gap-2'>
                    <div
                      className='cursor-pointer hover:underline'
                      onClick={() => window.open(doc.cloudinary_url, '_blank')}
                    >
                      <p className='text-sm font-semibold text-foreground'>
                        {doc.original_filename}
                      </p>
                      <p className='text-xs text-muted-foreground'>
                        {doc.file_type} • {doc.file_size_kb} KB
                      </p>
                    </div>
                    {!disabled && (
                      <Button
                        type='button'
                        variant='ghost'
                        size='sm'
                        onClick={() => handleRemove(index)}
                        className='h-8 w-8 p-0 opacity-0 transition-opacity group-hover:opacity-100'
                      >
                        <X className='h-4 w-4' />
                      </Button>
                    )}
                  </div>

                  {/* Description Input */}
                  <div>
                    <Textarea
                      placeholder={t('add_description_optional')}
                      value={doc.description}
                      onChange={e =>
                        handleDescriptionChange(index, e.target.value)
                      }
                      disabled={disabled}
                      className='flex min-h-[60px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {documents.length === 0 && (
        <div className='rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-8 text-center dark:border-stone-700 dark:bg-stone-900'>
          <FileText className='mx-auto h-12 w-12 text-muted-foreground' />
          <p className='mt-2 text-sm font-medium text-muted-foreground'>
            {t('no_documents_uploaded')}
          </p>
          <p className='text-xs text-muted-foreground'>
            {t('upload_documents_to_attach_to_this_journal')}
          </p>
        </div>
      )}
    </div>
  );
}
