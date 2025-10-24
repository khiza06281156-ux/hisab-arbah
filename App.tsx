import React, { useState, useMemo, useEffect } from 'react';
import type { CalculatorInputs, CalculationResults, HistoryItem as HistoryItemType } from './types';
import { InputField } from './components/InputField';
import { ResultBox } from './components/ResultBox';
import { HistoryItem } from './components/HistoryItem';

const App: React.FC = () => {
  const [inputs, setInputs] = useState<CalculatorInputs>({
    salePrice: '0',
    unitsPerOffer: '1',
    productCost: '0',
    deliveryCost: '0',
    adSpend: '0',
    incomingOrders: '0',
    confirmationRate: '80',
    deliveryRate: '90',
  });

  const [results, setResults] = useState<CalculationResults | null>(null);
  const [history, setHistory] = useState<HistoryItemType[]>([]);

  // Load history from localStorage on initial render
  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem('ecommerce-calculator-history');
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (error) {
      console.error("Failed to load history from localStorage", error);
      // If parsing fails, it's good to clear the corrupted data
      localStorage.removeItem('ecommerce-calculator-history');
    }
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setInputs((prevInputs) => ({
      ...prevInputs,
      [id]: value,
    }));
  };

  const handleCalculate = () => {
    const salePrice = parseFloat(inputs.salePrice) || 0;
    const unitsPerOffer = parseInt(inputs.unitsPerOffer, 10) || 1;
    const productCost = parseFloat(inputs.productCost) || 0;
    const deliveryCost = parseFloat(inputs.deliveryCost) || 0;
    const adSpend = parseFloat(inputs.adSpend) || 0;
    const incomingOrders = parseInt(inputs.incomingOrders, 10) || 0;
    const confirmationRate = parseFloat(inputs.confirmationRate) || 0;
    const deliveryRate = parseFloat(inputs.deliveryRate) || 0;

    const confirmedOrders = incomingOrders * (confirmationRate / 100);
    const deliveredOrders = confirmedOrders * (deliveryRate / 100);

    const adCostPerSale = deliveredOrders > 0 ? adSpend / deliveredOrders : 0;
    const productCostPerSale = productCost * unitsPerOffer;
    const totalCostPerSale = productCostPerSale + deliveryCost + adCostPerSale;
    const profitPerSale = salePrice - totalCostPerSale;
    const totalProfit = profitPerSale * deliveredOrders;

    const newResults = {
      adCostPerSale,
      profitPerSale,
      totalProfit,
    };
    setResults(newResults);

     // Save to history
    const newHistoryItem: HistoryItemType = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('ar-EG', {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
      }),
      inputs,
      results: newResults,
    };

    // Keep history to a reasonable size, e.g., 50 items
    const updatedHistory = [newHistoryItem, ...history].slice(0, 50);
    setHistory(updatedHistory);

    try {
      localStorage.setItem('ecommerce-calculator-history', JSON.stringify(updatedHistory));
    } catch (error) {
      console.error("Failed to save history to localStorage", error);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem('ecommerce-calculator-history');
    } catch (error) {
      console.error("Failed to clear history from localStorage", error);
    }
  };

  const handleLoadHistoryItem = (item: HistoryItemType) => {
    setInputs(item.inputs);
    setResults(item.results);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  const inputFields = useMemo(() => [
    { id: 'salePrice', label: 'ثمن البيع لكل عرض' },
    { id: 'unitsPerOffer', label: 'عدد القطع داخل العرض' },
    { id: 'productCost', label: 'تكلفة المنتج للوحدة' },
    { id: 'deliveryCost', label: 'تكلفة التوصيل لكل طلب (أنت تتحملها)' },
    { id: 'adSpend', label: 'إجمالي مصاريف الإعلان (خلال الفترة)' },
    { id: 'incomingOrders', label: 'عدد الطلبات الواردة (YouCan Order)' },
    { id: 'confirmationRate', label: 'نسبة التأكيد (%)' },
    { id: 'deliveryRate', label: 'نسبة التوصيل من المؤكدين (%)' },
  ], []);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-6 lg:p-8 flex items-center justify-center">
      <main className="w-full max-w-6xl mx-auto bg-slate-800/50 rounded-2xl shadow-2xl shadow-slate-950/50 ring-1 ring-white/10 backdrop-blur-sm">
        <div className="p-6 md:p-10">
          <h1 className="text-3xl md:text-4xl font-bold text-center mb-2 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
            حاسبة أرباح التجارة الإلكترونية
          </h1>
          <p className="text-center text-slate-400 mb-8">
            أدخل بياناتك لتحليل أرباحك بدقة وسهولة.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
            {/* Input Column */}
            <div className="flex flex-col gap-5">
              {inputFields.map(field => (
                  <InputField
                      key={field.id}
                      id={field.id as keyof CalculatorInputs}
                      label={field.label}
                      value={inputs[field.id as keyof CalculatorInputs]}
                      onChange={handleInputChange}
                      type="number"
                  />
              ))}
              <button
                onClick={handleCalculate}
                className="w-full mt-2 py-3 px-6 bg-purple-600 hover:bg-purple-700 rounded-lg text-lg font-bold transition-all duration-300 ease-in-out transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-purple-500/50"
              >
                حساب الأرباح
              </button>
            </div>

            {/* Results Column */}
            <div className="flex flex-col gap-6 lg:mt-0">
              <h2 className="text-2xl font-bold text-slate-200 border-b-2 border-slate-700 pb-2 mb-2">
                النتائج النهائية
              </h2>
              <ResultBox
                emoji="🟣"
                label="تكلفة الإعلان لكل مبيعة"
                value={results?.adCostPerSale}
                color="purple"
              />
              <ResultBox
                emoji="🟨"
                label="الربح الصافي لكل مبيعة (بعد الإعلان)"
                value={results?.profitPerSale}
                color="yellow"
              />
              <ResultBox
                emoji="🟥"
                label="إجمالي الربح/الخسارة النهائي"
                value={results?.totalProfit}
                color="red"
                isTotal={true}
              />
            </div>
          </div>
          
          {/* History Section */}
          {history.length > 0 && (
            <div className="mt-10 pt-6 border-t border-slate-700">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-slate-200">
                  سجل الحسابات
                </h2>
                <button
                  onClick={handleClearHistory}
                  className="py-2 px-4 bg-red-600/50 hover:bg-red-600 rounded-lg text-sm font-semibold transition-colors duration-200 focus:outline-none focus:ring-4 focus:ring-red-500/50"
                  aria-label="Clear all calculation history"
                >
                  مسح السجل
                </button>
              </div>
              <div className="max-h-72 overflow-y-auto space-y-3 pr-2">
                {history.map((item) => (
                  <HistoryItem
                    key={item.id}
                    item={item}
                    onLoad={() => handleLoadHistoryItem(item)}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
