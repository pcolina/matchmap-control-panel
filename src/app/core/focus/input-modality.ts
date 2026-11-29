export const trackInputModality = (doc: Document): (() => void) => {
  const root = doc.documentElement;
  const onPointer = (): void => {
    root.setAttribute('data-input', 'pointer');
  };
  const onKeydown = (event: KeyboardEvent): void => {
    if (event.key === 'Tab') {
      root.setAttribute('data-input', 'keyboard');
    }
  };
  doc.addEventListener('pointerdown', onPointer, true);
  doc.addEventListener('keydown', onKeydown, true);
  return () => {
    doc.removeEventListener('pointerdown', onPointer, true);
    doc.removeEventListener('keydown', onKeydown, true);
  };
};
