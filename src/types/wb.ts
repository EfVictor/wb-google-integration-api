export interface WbWarehouseTariffRaw {
  warehouseName: string;
  geoName: string;

  boxDeliveryBase: string;                 
  boxDeliveryCoefExpr: string;             
  boxDeliveryLiter: string;

  boxDeliveryMarketplaceBase: string;      
  boxDeliveryMarketplaceCoefExpr: string;  
  boxDeliveryMarketplaceLiter: string;

  boxStorageBase: string;                 
  boxStorageCoefExpr: string;             
  boxStorageLiter: string;
}

export interface WbTariffsDataRaw {
  dtNextBox: string;
  dtTillMax: string; 
  warehouseList: WbWarehouseTariffRaw[];
}

export interface WbTariffsResponseRaw {
  response: {
    data: WbTariffsDataRaw;
  };
}