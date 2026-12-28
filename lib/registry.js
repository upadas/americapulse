// Each series is explicitly approved for ingestion; no LLM-generated URLs or metrics.
export const SERIES=[
 {id:'A191RL1Q225SBEA',name:'Real GDP growth',group:'Growth',unit:'% annualized QoQ',freq:'quarterly',source:'BEA via FRED',transform:'lin',min:-100,max:100},
 {id:'PCEC96',name:'Real consumer spending',group:'Spending',unit:'% MoM',freq:'monthly',source:'BEA via FRED',transform:'pch',min:-50,max:50},
 {id:'DSPIC96',name:'Real disposable income',group:'Income',unit:'% MoM',freq:'monthly',source:'BEA via FRED',transform:'pch',min:-50,max:50},
 {id:'PSAVERT',name:'Personal saving rate',group:'Households',unit:'% of DPI',freq:'monthly',source:'BEA via FRED',transform:'lin',min:-20,max:100},
 {id:'UNRATE',name:'Unemployment rate',group:'Jobs',unit:'%',freq:'monthly',source:'BLS via FRED',transform:'lin',min:0,max:50},
 {id:'PAYEMS',name:'Payroll employment',group:'Jobs',unit:'thousands of jobs',freq:'monthly',source:'BLS via FRED',transform:'lin',min:0,max:500000},
 {id:'CPIAUCNS',name:'CPI inflation',group:'Prices',unit:'% YoY, NSA',freq:'monthly',source:'BLS via FRED',transform:'pc1',min:-50,max:100},
 {id:'RSAFS',name:'Retail & food services sales',group:'Spending',unit:'% YoY, nominal',freq:'monthly',source:'Census via FRED',transform:'pc1',min:-100,max:150},
 {id:'ECOMSA',name:'Retail e-commerce sales',group:'Spending',unit:'% YoY, nominal',freq:'quarterly',source:'Census via FRED',transform:'pc1',min:-100,max:200},
 {id:'ECOMPCTSA',name:'E-commerce share of retail',group:'Spending',unit:'% of retail',freq:'quarterly',source:'Census via FRED',transform:'lin',min:0,max:100},
 {id:'FEDFUNDS',name:'Effective federal funds rate',group:'Rates',unit:'% monthly average',freq:'monthly',source:'Federal Reserve via FRED',transform:'lin',min:-5,max:50},
 {id:'HOUST',name:'Housing starts',group:'Housing',unit:'thousands, SAAR',freq:'monthly',source:'Census/HUD via FRED',transform:'lin',min:0,max:10000},
 {id:'ICSA',name:'Initial jobless claims',group:'Jobs',unit:'weekly claims, SA',freq:'weekly',source:'Department of Labor via FRED',transform:'lin',min:0,max:10000000},
 {id:'TDSP',name:'Household debt service ratio',group:'Households',unit:'% of DPI',freq:'quarterly',source:'Federal Reserve via FRED',transform:'lin',min:0,max:100},
 {id:'PCEPI',name:'PCE inflation',group:'Prices',unit:'% YoY',freq:'monthly',source:'BEA via FRED',transform:'pc1',min:-50,max:100}
];
// Original public agency feeds. Add commercial news only after explicit licensing review.
export const FEEDS=[
 {name:'Federal Reserve',url:'https://www.federalreserve.gov/feeds/press_all.xml',host:'www.federalreserve.gov'},
 {name:'BLS',url:'https://www.bls.gov/feed/bls_latest.rss',host:'www.bls.gov'}
];
