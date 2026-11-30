import React, { useState } from 'react';
import { DiagramType } from '../data/iksCatalog';
import { ScientificDiagramPlate } from './ScientificDiagramPlate';

interface ArchivalImageProps {
  src: string;
  alt: string;
  title: string;
  accessionNumber: string;
  diagramType: DiagramType;
  className?: string;
  imgClassName?: string;
}

export const ArchivalImage: React.FC<ArchivalImageProps> = ({
  src,
  alt,
  title,
  accessionNumber,
  diagramType,
  className = '',
  imgClassName = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div className={className}>
        <ScientificDiagramPlate
          type={diagramType}
          title={title}
          accessionNumber={accessionNumber}
        />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-stone-100 dark:bg-stone-900 ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
};
