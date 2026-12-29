import { useGetNearTargetQuery } from '../services/businessApi';

export const useNearTargetCount = () => {
  const { data, isLoading, isError } = useGetNearTargetQuery(undefined, {
    pollingInterval: 5 * 60 * 1000,
  });

  if (isLoading || isError) return undefined;
  return data?.length;
};
