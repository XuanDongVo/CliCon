import { Input } from "@/components/ui/input";
import type { District, Province, Ward } from "@/types/location";
import type { CheckoutFormState } from "@/components/checkout/types";

type ShippingFormProps = {
	form: CheckoutFormState;
	inputCls: string;
	provinces: Province[];
	districts: District[];
	wards: Ward[];
	selectedProvince: string;
	selectedDistrict: string;
	selectedWard: string;
	onUpdateField: (field: keyof CheckoutFormState, value: string) => void;
	onProvinceChange: (provinceId: string) => void;
	onDistrictChange: (districtId: string) => void;
	onWardChange: (wardCode: string) => void;
	onAddressBlur: () => void;
};

export function ShippingForm({
	form,
	inputCls,
	provinces,
	districts,
	wards,
	selectedProvince,
	selectedDistrict,
	selectedWard,
	onUpdateField,
	onProvinceChange,
	onDistrictChange,
	onWardChange,
	onAddressBlur,
}: ShippingFormProps) {
	return (
		<div className="bg-white rounded-2xl border border-neutral-100 p-8">
			<h2 className="text-lg font-bold text-neutral-900 mb-6">Thông tin giao hàng</h2>

			<div className="grid grid-cols-1 md:grid-cols-2 gap-5">
				<div className="md:col-span-2">
					<label className="text-[13px] text-neutral-500 block mb-2">Họ và tên</label>
					<Input
						value={form.name}
						onChange={(e) => onUpdateField("name", e.target.value)}
						placeholder="Nguyễn Văn A"
						className={inputCls}
					/>
				</div>

				<div className="md:col-span-2">
					<label className="text-[13px] text-neutral-500 block mb-2">Email</label>
					<Input
						value={form.email}
						onChange={(e) => onUpdateField("email", e.target.value)}
						placeholder="you@example.com"
						type="email"
						className={inputCls}
					/>
				</div>

				<div>
					<label className="text-[13px] text-neutral-500 block mb-2">Số điện thoại</label>
					<Input
						value={form.phone}
						onChange={(e) => onUpdateField("phone", e.target.value)}
						placeholder="+84..."
						className={inputCls}
                        required
					/>
				</div>

				<div>
					<label className="text-[13px] text-neutral-500 block mb-2">Tỉnh / Thành</label>
					<select
						className={`${inputCls} w-full px-3 outline-none`}
						value={selectedProvince}
						onChange={(e) => onProvinceChange(e.target.value)}
					>
						<option value="">Chọn Tỉnh/Thành</option>
						{provinces.map((province) => (
							<option key={province.provinceId} value={province.provinceId}>
								{province.provinceName}
							</option>
						))}
					</select>
				</div>

				<div>
					<label className="text-[13px] text-neutral-500 block mb-2">Quận / Huyện</label>
					<select
						className={`${inputCls} w-full px-3 outline-none disabled:opacity-50`}
						value={selectedDistrict}
						disabled={!selectedProvince}
						onChange={(e) => onDistrictChange(e.target.value)}
					>
						<option value="">Chọn Quận/Huyện</option>
						{districts.map((district) => (
							<option key={district.districtId} value={district.districtId}>
								{district.districtName}
							</option>
						))}
					</select>
				</div>

				<div>
					<label className="text-[13px] text-neutral-500 block mb-2">Phường / Xã</label>
					<select
						className={`${inputCls} w-full px-3 outline-none disabled:opacity-50`}
						value={selectedWard}
						disabled={!selectedDistrict}
						onChange={(e) => onWardChange(e.target.value)}
					>
						<option value="">Chọn Phường/Xã</option>
						{wards.map((ward) => (
							<option key={ward.wardCode} value={ward.wardCode}>
								{ward.wardName}
							</option>
						))}
					</select>
				</div>

				<div className="md:col-span-2">
					<label className="text-[13px] text-neutral-500 block mb-2">Địa chỉ</label>
					<Input
						value={form.address}
						onChange={(e) => onUpdateField("address", e.target.value)}
						onBlur={onAddressBlur}
						className={inputCls}
					/>
				</div>
			</div>
		</div>
	);
}
