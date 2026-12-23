import { useMemo } from "react";
export const useCurrentYear= () => {
  return useMemo(() => new Date().getFullYear(), []);
}

export default useCurrentYear;
