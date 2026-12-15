// Supabase configuration and database wrapper
// Replace these with your actual Supabase project URL and anon key
const SUPABASE_URL = 'https://xrohzknpyshslhwsjnfw.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_XFd1rVf5VKWzSwgJGycGqw_iGfiQH5O';

class Database {
  static async request(endpoint, method = 'GET', body = null) {
    if (SUPABASE_URL === 'YOUR_SUPABASE_URL' || SUPABASE_ANON_KEY === 'YOUR_SUPABASE_ANON_KEY') {
      throw new Error('Supabase URL and Anon Key are not configured. Please update js/db.js with your Supabase credentials.');
    }

    const headers = {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    };

    const options = {
      method: method,
      headers: headers
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, options);
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Supabase error: ${err}`);
    }

    const text = await response.text();
    return text ? JSON.parse(text) : null;
  }

  static async getAllRecords() {
    const data = await this.request('records?select=*&order=id.asc');
    if (!data) return [];
    // Map snake_case from Supabase to camelCase for frontend
    return data.map(r => ({
      id: r.id,
      date: r.date,
      customerName: r.customer_name,
      productName: r.product_name,
      cardName: r.card_name,
      purchasedFrom: r.purchased_from,
      costPrice: r.cost_price,
      sellPrice: r.sell_price,
      cashbackPercent: r.cashback_percent,
      cashbackAmount: r.cashback_amount,
      profitType: r.profit_type,
      profit: r.profit,
      amountReceived: r.amount_received,
      amountPending: r.amount_pending
    }));
  }

  static async addRecord(record) {
    const payload = {
      date: record.date,
      customer_name: record.customerName,
      product_name: record.productName,
      card_name: record.cardName,
      purchased_from: record.purchasedFrom,
      cost_price: record.costPrice,
      sell_price: record.sellPrice,
      cashback_percent: record.cashbackPercent,
      cashback_amount: record.cashbackAmount,
      profit_type: record.profitType,
      profit: record.profit,
      amount_received: record.amountReceived,
      amount_pending: record.amountPending
    };
    const res = await this.request('records', 'POST', payload);
    return res ? res[0] : null;
  }

  static async updateRecord(record) {
    const id = record.id;
    const payload = {
      date: record.date,
      customer_name: record.customerName,
      product_name: record.productName,
      card_name: record.cardName,
      purchased_from: record.purchasedFrom,
      cost_price: record.costPrice,
      sell_price: record.sellPrice,
      cashback_percent: record.cashbackPercent,
      cashback_amount: record.cashbackAmount,
      profit_type: record.profitType,
      profit: record.profit,
      amount_received: record.amountReceived,
      amount_pending: record.amountPending
    };
    const res = await this.request(`records?id=eq.${id}`, 'PATCH', payload);
    return res ? res[0] : null;
  }

  static async deleteRecord(id) {
    return await this.request(`records?id=eq.${id}`, 'DELETE');
  }
}

// Shared Utility Functions
const CARD_OPTIONS = [
  "AXIS ACE", "SBI BPCL", "UPI", "FK AXIS", "ICICI AMAZON",
  "AXIS INDIAN", "AXIS MYZONE", "ICICI CORAL", "HDFC",
  "HDFC RUPAY", "SBI CB", "SBI RUPAY", "FK AXIS MY",
  "RBL", "YES KIWI", "IDFC", "HDFC TATA", "INDUSIND"
];

function populateCardDropdowns() {
  const selects = document.querySelectorAll('select#cardName, select#editCardName, select#filterCard');
  selects.forEach(select => {
    if (!select) return;
    const currentVal = select.value;
    const defaultOpt = select.options[0] ? select.options[0].outerHTML : '<option value="">-- Select Card --</option>';
    select.innerHTML = defaultOpt;

    if (select.id === 'filterCard') {
      select.innerHTML = '<option value="">All Cards</option>';
    }

    CARD_OPTIONS.forEach(card => {
      const opt = document.createElement('option');
      opt.value = card;
      opt.textContent = card;
      select.appendChild(opt);
    });
    select.value = currentVal;
    updateFloatingLabel(select);
  });
}

// Floating label helper for select elements
function updateFloatingLabel(select) {
  const wrapper = select.closest('.floating-label');
  if (wrapper) {
    if (select.value && select.value !== '') {
      wrapper.classList.add('has-value');
    } else {
      wrapper.classList.remove('has-value');
    }
  }
}

// Initialize floating labels for all select elements
function initFloatingLabels() {
  document.querySelectorAll('.floating-label select').forEach(select => {
    // Initial check
    updateFloatingLabel(select);
    // Listen for changes
    select.addEventListener('change', () => updateFloatingLabel(select));
  });
}

function autoDetectProfitType(costPrice, sellPrice, cashbackPercent) {
  const hasCommissionProfit = sellPrice > costPrice;
  const hasCashback = cashbackPercent > 0;

  if (hasCommissionProfit && hasCashback) {
    return 'Both';
  } else if (hasCashback && !hasCommissionProfit) {
    return 'Cashback';
  } else {
    return 'Comission';
  }
}

function getCashbackAmount(costPrice, cashbackPercent) {
  return (costPrice * cashbackPercent) / 100;
}

function showSuccessMessage(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>✅</span> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function exportToExcel(records) {
  if (records.length === 0) {
    alert('No records to export. Please add some records first.');
    return;
  }

  const exportData = records.map((r, idx) => ({
    'Date': r.date ? new Date(r.date) : null,
    'S.No': idx + 1,
    'Customer Name': r.customerName,
    'Product Name': r.productName,
    'Card Name': r.cardName,
    'Purchased From': r.purchasedFrom,
    'Cost Price (₹)': r.costPrice,
    'Cashback %': r.cashbackPercent,
    'Cashback Amt (₹)': r.cashbackAmount,
    'Profit Type': r.profitType,
    'Sell Price (₹)': r.sellPrice,
    'Profit (₹)': r.profit,
    'Amount Received (₹)': r.amountReceived,
    'Amount Pending (₹)': r.amountPending
  }));

  const ws = XLSX.utils.json_to_sheet(exportData, { dateNF: 'YYYY-MM-DD' });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Records');

  ws['!cols'] = [
    { wch: 12 }, { wch: 6 }, { wch: 20 }, { wch: 20 }, { wch: 18 },
    { wch: 15 }, { wch: 15 }, { wch: 12 }, { wch: 15 }, { wch: 15 },
    { wch: 15 }, { wch: 12 }, { wch: 18 }, { wch: 18 }
  ];

  const date = new Date().toISOString().split('T')[0];
  XLSX.writeFile(wb, `Records_${date}.xlsx`);
  showSuccessMessage('Excel file downloaded successfully!');
}
