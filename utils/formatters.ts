export const formatCurrency = (val: any) => {
    const num = parseFloat(val || 0);
    if (isNaN(num)) return '₹0.00';

    // Handle astronomical numbers that toFixed(2) fails to clean (>= 10^21)
    if (num > 1e20 || num < -1e20) {
        return `₹${num.toExponential(2)}`;
    }

    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num);
};
