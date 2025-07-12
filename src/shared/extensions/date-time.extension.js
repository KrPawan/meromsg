import { useSession } from "next-auth/react";

export default function useFormatHelper() {
    const { data: session } = useSession();

    const locale = session?.org?.locale || 'en-IN'; // 'en-US'
    const currency = session?.org?.currency || 'NRP'; // 'USD', 'INR'

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    };

    return {
        formatCurrency
    }
}