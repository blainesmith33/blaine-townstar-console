import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';

export interface ReferenceImage {
  readonly id: string;
  readonly name: string;
  readonly url: string;
}

interface ReferenceImageContextValue {
  readonly images: readonly ReferenceImage[];
  readonly activeIndex: number;
  readonly visible: boolean;
  readonly zoom: number;
  readonly active: ReferenceImage | undefined;
  openPicker: () => void;
  showPanel: () => void;
  hidePanel: () => void;
  togglePanel: () => void;
  setActiveIndex: (index: number) => void;
  setZoom: (zoom: number) => void;
  removeActive: () => void;
}

const ReferenceImageContext = createContext<ReferenceImageContextValue | null>(null);

export const referenceCountLabel = (count: number): string =>
  `${count} screenshot${count === 1 ? '' : 's'} loaded`;

export function ReferenceImageProvider({ children }: { readonly children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [images, setImages] = useState<readonly ReferenceImage[]>([]);
  const [activeIndex, setActiveIndexState] = useState(0);
  const [zoom, setZoomState] = useState(1);
  const inputRef = useRef<HTMLInputElement>(null);
  const objectUrls = useRef(new Set<string>());
  const cleanupTimer = useRef<number | null>(null);

  useEffect(() => {
    if (cleanupTimer.current !== null) {
      window.clearTimeout(cleanupTimer.current);
      cleanupTimer.current = null;
    }
    return () => {
      cleanupTimer.current = window.setTimeout(() => {
        objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
        objectUrls.current.clear();
      }, 0);
    };
  }, []);

  const addImages = (event: ChangeEvent<HTMLInputElement>) => {
    const files = [...(event.target.files ?? [])];
    if (files.length === 0) return;
    const additions = files.map((file, index) => {
      const url = URL.createObjectURL(file);
      objectUrls.current.add(url);
      return {
        id: `${file.name}-${file.lastModified}-${file.size}-${index}`,
        name: file.name,
        url,
      };
    });
    setImages((current) => {
      setActiveIndexState(current.length);
      return [...current, ...additions];
    });
    setZoomState(1);
    setVisible(true);
    event.target.value = '';
  };

  const active = images[activeIndex];
  const value = useMemo<ReferenceImageContextValue>(() => ({
    images,
    activeIndex,
    visible,
    zoom,
    active,
    openPicker: () => inputRef.current?.click(),
    showPanel: () => setVisible(true),
    hidePanel: () => setVisible(false),
    togglePanel: () => setVisible((current) => !current),
    setActiveIndex: (index) =>
      setActiveIndexState(Math.max(0, Math.min(images.length - 1, index))),
    setZoom: (nextZoom) => setZoomState(Math.max(0.5, Math.min(3, nextZoom))),
    removeActive: () => {
      if (!active) return;
      URL.revokeObjectURL(active.url);
      objectUrls.current.delete(active.url);
      const next = images.filter((image) => image.id !== active.id);
      setImages(next);
      setActiveIndexState(Math.min(activeIndex, Math.max(0, next.length - 1)));
      setZoomState(1);
    },
  }), [active, activeIndex, images, visible, zoom]);

  return (
    <ReferenceImageContext.Provider value={value}>
      <input
        accept="image/*"
        aria-label="Choose local reference screenshots"
        className="visually-hidden"
        multiple
        onChange={addImages}
        ref={inputRef}
        type="file"
      />
      {children}
    </ReferenceImageContext.Provider>
  );
}

export const useReferenceImages = (): ReferenceImageContextValue => {
  const context = useContext(ReferenceImageContext);
  if (!context) throw new Error('ReferenceImageProvider is missing.');
  return context;
};
