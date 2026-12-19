// واتساب بيحتاج الرقم بالصيغة الدولية من غير + ولا أصفار: 201012345678
export function whatsappLink(phone: string, text?: string) {
  let digits = phone.replace(/\D/g, "");

  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = "20" + digits.slice(1); // رقم مصري محلي

  const query = text ? `?text=${encodeURIComponent(text)}` : "";
  return `https://wa.me/${digits}${query}`;
}