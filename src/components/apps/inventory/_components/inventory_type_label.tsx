interface IInventoryTypeLabelProps {
  type: 'purchase' | 'sales' | 'production';
}

export const InventoryTypeLabel = ({ type }: IInventoryTypeLabelProps) => {
  const getType = () => {
    switch (type) {
      case 'purchase':
        return 'Purchase';
      case 'sales':
        return 'Sales';
      case 'production':
        return 'Production';
      default:
        return 'Unknown';
    }
  };
  const getBGColor = () => {
    switch (type) {
      case 'purchase':
        return 'bg-success';
      case 'sales':
        return 'bg-secondary';
      case 'production':
        return 'bg-warning';
      default:
        return 'bg-secondary';
    }
  };
  return <span className={'badge ' + getBGColor()}>{getType()}</span>;
};
