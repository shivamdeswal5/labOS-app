const accountName = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME;
const bankName = process.env.NEXT_PUBLIC_BANK_NAME;
const accountNumber = process.env.NEXT_PUBLIC_BANK_ACCOUNT_NUMBER;
const ifsc = process.env.NEXT_PUBLIC_BANK_IFSC;

/** Pathiq's own account for plan payments. Null until all four values are set: labs must never see an example account. */
export const BANK_TRANSFER =
  accountName && bankName && accountNumber && ifsc ? { accountName, bankName, accountNumber, ifsc } : null;
