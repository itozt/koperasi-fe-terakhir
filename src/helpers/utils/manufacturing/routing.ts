export interface RoutingProperty {
  name: string | null;
  order_sequence: number | null;
  item_pkid: number | null;
  operation_pkid: number | null;
}

export const routingInitialState: RoutingProperty = {
  name: null,
  order_sequence: null,
  item_pkid: null,
  operation_pkid: null,
};

export const listRoutingInitialState: RoutingProperty[] = [];
