import type { ReactNode } from 'react';

interface GraphiteMeshProps {
  children: ReactNode;
}

export function GraphiteMesh({ children }: GraphiteMeshProps) {
  return (
    <div className="aura-bg">
      <div className="aura-layer aura-layer-1" aria-hidden="true" />
      <div className="aura-layer aura-layer-2" aria-hidden="true" />
      <div className="aura-layer aura-layer-3" aria-hidden="true" />
      <div className="aura-layer aura-layer-4" aria-hidden="true" />
      <div className="aura-content">{children}</div>
    </div>
  );
}