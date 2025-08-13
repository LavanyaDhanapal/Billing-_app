export function generateGlobalCompanyTenantId(existingTenantIds: string[]): string {
  let maxNum = 0;

  for (const id of existingTenantIds) {
    // Match company_0001 format (4 digit numbers)
    const match = id.match(/^company_(\d{4})$/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxNum) {
        maxNum = num;
      }
    }
  }

  const nextNum = maxNum + 1;
  const nextNumStr = nextNum.toString().padStart(4, '0'); // zero-pad to 4 digits

  return `company_${nextNumStr}`;
}
