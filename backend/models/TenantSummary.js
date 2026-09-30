import mongoose from "mongoose";

const tenantSummarySchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Tenant",
      required: true,
    },

    firstMonthRentPaid: String,
    onTime: String,
    phoneCallResponse: String,
    withinGracePeriod: String,
    overDue: String,
    addedInAdvance: String,
    conflicts: String,
    remarks: String,
    generalConduct: String,
  },
  { timestamps: true },
);

export default mongoose.model("TenantSummary", tenantSummarySchema);
