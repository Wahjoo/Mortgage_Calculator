document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('mortgageForm');
  const amountInput = document.getElementById('amount');
  const termInput = document.getElementById('term');
  const rateInput = document.getElementById('rate');
  const typeInputs = document.querySelectorAll('input[name="type"]');
  const clearBtn = document.getElementById('clearAllBtn');
  
  const emptyState = document.getElementById('emptyState');
  const resultsState = document.getElementById('resultsState');
  const monthlyRepaymentEl = document.getElementById('monthlyRepayment');
  const totalRepaymentEl = document.getElementById('totalRepayment');

  // Format number as currency (GBP)
  const formatCurrency = (num) => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  // Helper to show error
  const showError = (inputElement, errorElementId) => {
    const errorEl = document.getElementById(errorElementId);
    const formGroup = inputElement.closest('.form-group');
    if (errorEl) errorEl.classList.remove('hidden');
    if (formGroup) formGroup.classList.add('error');
    inputElement.setAttribute('aria-invalid', 'true');
  };

  // Helper to clear error
  const clearError = (inputElement, errorElementId) => {
    const errorEl = document.getElementById(errorElementId);
    const formGroup = inputElement.closest('.form-group');
    if (errorEl) errorEl.classList.add('hidden');
    if (formGroup) formGroup.classList.remove('error');
    inputElement.removeAttribute('aria-invalid');
  };

  // Clear all form data and reset states
  clearBtn.addEventListener('click', () => {
    form.reset();
    
    // Clear all errors
    clearError(amountInput, 'amount-error');
    clearError(termInput, 'term-error');
    clearError(rateInput, 'rate-error');
    
    // Clear radio styles
    const typeFieldset = typeInputs[0].closest('fieldset');
    const typeErrorEl = document.getElementById('type-error');
    if (typeErrorEl) typeErrorEl.classList.add('hidden');
    
    // Reset radio background styling
    document.querySelectorAll('.radio-label').forEach(label => {
      label.classList.remove('bg-brand-lime/10', 'border-brand-lime');
    });

    // Reset view
    emptyState.classList.remove('hidden');
    emptyState.classList.add('flex');
    resultsState.classList.add('hidden');
    resultsState.classList.remove('flex');
  });

  // Handle styling for radio buttons
  typeInputs.forEach(radio => {
    radio.addEventListener('change', (e) => {
      // Clear radio errors if any
      const typeErrorEl = document.getElementById('type-error');
      if (typeErrorEl) typeErrorEl.classList.add('hidden');

      // Update styling
      document.querySelectorAll('.radio-label').forEach(label => {
        if (label.contains(e.target)) {
          label.classList.add('bg-brand-lime/10', 'border-brand-lime');
        } else {
          label.classList.remove('bg-brand-lime/10', 'border-brand-lime');
        }
      });
    });
  });

  // Form Submission
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let isValid = true;

    // Validate Amount
    const rawAmountValue = amountInput.value.replace(/,/g, '');
    const amount = parseFloat(rawAmountValue);
    if (!rawAmountValue || isNaN(amount) || amount <= 0) {
      showError(amountInput, 'amount-error');
      isValid = false;
    } else {
      clearError(amountInput, 'amount-error');
    }

    // Validate Term
    const term = parseFloat(termInput.value);
    if (!termInput.value || isNaN(term) || term <= 0) {
      showError(termInput, 'term-error');
      isValid = false;
    } else {
      clearError(termInput, 'term-error');
    }

    // Validate Rate
    const rate = parseFloat(rateInput.value);
    if (!rateInput.value || isNaN(rate) || rate <= 0) {
      showError(rateInput, 'rate-error');
      isValid = false;
    } else {
      clearError(rateInput, 'rate-error');
    }

    // Validate Type
    let selectedType = null;
    typeInputs.forEach(radio => {
      if (radio.checked) selectedType = radio.value;
    });

    const typeErrorEl = document.getElementById('type-error');
    if (!selectedType) {
      if (typeErrorEl) typeErrorEl.classList.remove('hidden');
      isValid = false;
    } else {
      if (typeErrorEl) typeErrorEl.classList.add('hidden');
    }

    // If form is valid, calculate repayments
    if (isValid) {
      const p = amount;
      const r = (rate / 100) / 12; // Monthly interest rate
      const n = term * 12; // Total number of months

      let monthlyRepayment = 0;
      let totalRepayment = 0;

      if (selectedType === 'repayment') {
        // Repayment Mortgage Formula: M = P [ i(1 + i)^n ] / [ (1 + i)^n - 1 ]
        monthlyRepayment = p * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        totalRepayment = monthlyRepayment * n;
      } else if (selectedType === 'interest-only') {
        // Interest Only Formula: M = P * i
        monthlyRepayment = p * r;
        // Total repayment = total interest + principal
        totalRepayment = (monthlyRepayment * n) + p;
      }

      // Update UI
      monthlyRepaymentEl.textContent = formatCurrency(monthlyRepayment);
      totalRepaymentEl.textContent = formatCurrency(totalRepayment);

      // Toggle views
      emptyState.classList.add('hidden');
      emptyState.classList.remove('flex');
      resultsState.classList.remove('hidden');
      resultsState.classList.add('flex');
      
      // Scroll to results on mobile
      if (window.innerWidth < 768) {
        resultsState.scrollIntoView({ behavior: 'smooth' });
      }
    }
  });

  // Format amount input with commas
  amountInput.addEventListener('input', (e) => {
    // Remove non-digit characters except period
    let value = e.target.value.replace(/[^0-9.]/g, '');
    
    // Prevent multiple periods
    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }

    if (value) {
      const [integer, decimal] = value.split('.');
      const formattedInteger = parseInt(integer || '0', 10).toLocaleString('en-US');
      e.target.value = decimal !== undefined ? `${formattedInteger}.${decimal}` : formattedInteger;
    } else {
      e.target.value = '';
    }
  });

  // Clear individual errors on input
  [amountInput, termInput, rateInput].forEach(input => {
    input.addEventListener('input', () => {
      clearError(input, `${input.id}-error`);
    });
  });
});
