import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import type { PaymentMethod } from "@/types/order";

type PaymentMethodSectionProps = {
	paymentMethod: PaymentMethod;
	onChange: (value: PaymentMethod) => void;
};

export function PaymentMethodSection({ paymentMethod, onChange }: PaymentMethodSectionProps) {
	return (
		<div className="bg-white rounded-2xl border border-neutral-100 p-8">
			<h2 className="text-lg font-bold text-neutral-900 mb-6">Thanh toán</h2>

			<RadioGroup
				value={paymentMethod}
				onValueChange={(value) => onChange(value as PaymentMethod)}
				className="space-y-4"
			>
				<div className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4">
					<RadioGroupItem value="VNPAY" id="vnpay" />
					<label
						htmlFor="vnpay"
						className="cursor-pointer font-medium text-neutral-900 text-sm"
					>
						Thanh toán qua VNPAY
					</label>
				</div>

				<div className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4">
					<RadioGroupItem value="COD" id="cod" />
					<label
						htmlFor="cod"
						className="cursor-pointer font-medium text-neutral-900 text-sm"
					>
						Thanh toán khi nhận hàng
					</label>
				</div>
			</RadioGroup>
		</div>
	);
}
