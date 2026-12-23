import { useContext } from 'react';
import { AnthemContext } from './anthemContextBase';

export function useAnthem() {
  const ctx = useContext(AnthemContext);
  if (!ctx) throw new Error('useAnthem must be used inside AnthemProvider');
  return ctx;
}
