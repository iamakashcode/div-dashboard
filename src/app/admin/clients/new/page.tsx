import { PageHeader, Card } from "@/components/ui";
import { createClient } from "@/app/admin/actions";

const input =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-gray-900 focus:outline-none";
const label = "mb-1 block text-sm font-medium text-gray-700";

export default function NewClientPage() {
  return (
    <div className="max-w-2xl">
      <PageHeader title="Add client" subtitle="Create a client login and fill in their details" />
      <Card>
        <form action={createClient} className="space-y-5">
          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">Account & company</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Contact name *</label>
                <input name="name" required className={input} />
              </div>
              <div>
                <label className={label}>Company name *</label>
                <input name="companyName" required className={input} />
              </div>
              <div>
                <label className={label}>Login email *</label>
                <input name="email" type="email" required className={input} />
              </div>
              <div>
                <label className={label}>Phone</label>
                <input name="phone" className={input} />
              </div>
              <div>
                <label className={label}>Temp password * (min 6)</label>
                <input name="password" type="text" required minLength={6} className={input} />
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">First project (optional)</h3>
            <div>
              <label className={label}>Project name</label>
              <input name="projectName" className={input} placeholder="e.g. Corporate website" />
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-semibold text-gray-900">
              Billable service / renewal (optional)
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={label}>Service name</label>
                <input name="serviceName" className={input} placeholder="Annual hosting + domain" />
              </div>
              <div>
                <label className={label}>Amount (₹)</label>
                <input name="serviceAmount" type="number" min="0" className={input} />
              </div>
              <div>
                <label className={label}>Billing cycle</label>
                <select name="billingCycle" className={input} defaultValue="YEARLY">
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </div>
              <div>
                <label className={label}>Next renewal date</label>
                <input name="renewalDate" type="date" className={input} />
              </div>
            </div>
          </section>

          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
          >
            Create client
          </button>
        </form>
      </Card>
    </div>
  );
}
