export interface CalculatorInputs {
  salePrice: string;
  unitsPerOffer: string;
  productCost: string;
  deliveryCost: string;
  adSpend: string;
  incomingOrders: string;
  confirmationRate: string;
  deliveryRate: string;
}

export interface CalculationResults {
  adCostPerSale: number;
  profitPerSale: number;
  totalProfit: number;
}

export interface HistoryItem {
  id: number;
  timestamp: string;
  inputs: CalculatorInputs;
  results: CalculationResults;
}
