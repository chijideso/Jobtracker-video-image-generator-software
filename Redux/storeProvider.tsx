'use client';

import { useRef } from 'react';
import  {Provider}  from 'react-redux'; // <--- Ensure 'type' is removed here
import { makeStore, AppStore } from './store';

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  // Use 'null' as initial value to satisfy the TypeScript overload
  const storeRef = useRef<AppStore | null>(null);
  
  if (!storeRef.current) {
    // Create the store instance the first time this renders
    storeRef.current = makeStore();
  }

  // Passing storeRef.current! (non-null assertion) tells TS it's definitely there
  return <Provider store={storeRef.current!}>{children}</Provider>;
}