import { RecurringPaymentForm } from "@/components/expenses/recurring-payment-form";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";

export default function RecurringPaymentsPage() {
  return (
    <>
      <PageHeader title="Recurring payments" description="Create autopay records using the documented recurring payment endpoint." />
      <Card>
        <RecurringPaymentForm />
      </Card>
    </>
  );
}
