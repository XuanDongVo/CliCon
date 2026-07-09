export const formatVND = (price: number) => {
	if (isNaN(price)) return '0 ₫';

	return new Intl.NumberFormat('vi-VN', {
		style: 'currency',
		currency: 'VND',
	}).format(price);
};