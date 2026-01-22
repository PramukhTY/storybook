// DataGridApp.tsx - Single file implementation of the DataGrid component
// Includes all types, utilities, hooks, and the main component for easy deployment.

import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';

// Types
export interface Column {
  key: string;
  label: string;
  width: number;
  resizable?: boolean;
  pinned?: 'left';
}

export interface Row {
  id: string;
  [key: string]: any;
}

export interface DataGridProps {
  columns: Column[];
  rows: Row[];
  rowHeight: number;
  containerHeight: number;
  containerWidth: number;
  onCellClick?: (rowId: string, columnKey: string) => void;
  onSelectionChange?: (selectedRows: string[]) => void;
}

export interface ViewportState {
  scrollTop: number;
  scrollLeft: number;
  containerHeight: number;
  containerWidth: number;
}

export interface VirtualizationState {
  visibleRowStart: number;
  visibleRowEnd: number;
  visibleColumnStart: number;
  visibleColumnEnd: number;
  overscan: number;
}

export interface InteractionState {
  focusedCell: { rowId: string; columnKey: string } | null;
  selectedRows: Set<string>;
}

export interface PerformanceMetrics {
  fps: number;
  scrollLatency: number;
  memoryUsage?: number;
}

// Utilities
function calculateVisibleRows(
  scrollTop: number,
  rowHeight: number,
  totalRows: number,
  containerHeight: number,
  overscan: number
): { start: number; end: number } {
  const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const end = Math.min(
    totalRows - 1,
    Math.ceil((scrollTop + containerHeight) / rowHeight) + overscan
  );
  return { start, end };
}

function calculateVisibleColumns(
  scrollLeft: number,
  columns: Column[],
  containerWidth: number,
  overscan: number
): { start: number; end: number } {
  const pinnedWidth = columns
    .filter(col => col.pinned === 'left')
    .reduce((sum, col) => sum + col.width, 0);
  const scrollableWidth = containerWidth - pinnedWidth;
  const scrollableColumns = columns.filter(col => !col.pinned);

  let start = 0;
  let cumulativeWidth = 0;
  for (let i = 0; i < scrollableColumns.length; i++) {
    cumulativeWidth += scrollableColumns[i].width;
    if (cumulativeWidth > scrollLeft) {
      start = Math.max(0, i - overscan);
      break;
    }
  }

  let end = scrollableColumns.length - 1;
  cumulativeWidth = 0;
  for (let i = start; i < scrollableColumns.length; i++) {
    cumulativeWidth += scrollableColumns[i].width;
    if (cumulativeWidth >= scrollableWidth + scrollLeft) {
      end = Math.min(scrollableColumns.length - 1, i + overscan);
      break;
    }
  }

  const pinnedCount = columns.filter(col => col.pinned === 'left').length;
  return { start: start + pinnedCount, end: end + pinnedCount };
}

function calculateTotalWidth(columns: Column[]): number {
  return columns.reduce((sum, col) => sum + col.width, 0);
}

function calculateTotalHeight(totalRows: number, rowHeight: number): number {
  return totalRows * rowHeight;
}

// Hooks
function viewportReducer(
  state: ViewportState,
  action: { type: string; payload: Partial<ViewportState> }
): ViewportState {
  switch (action.type) {
    case 'UPDATE_SCROLL':
      return { ...state, ...action.payload };
    case 'UPDATE_SIZE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

function interactionReducer(
  state: InteractionState,
  action: { type: string; payload?: any }
): InteractionState {
  switch (action.type) {
    case 'SET_FOCUS':
      return { ...state, focusedCell: action.payload };
    case 'TOGGLE_SELECTION':
      const newSelected = new Set(state.selectedRows);
      if (newSelected.has(action.payload)) {
        newSelected.delete(action.payload);
      } else {
        newSelected.add(action.payload);
      }
      return { ...state, selectedRows: newSelected };
    case 'CLEAR_SELECTION':
      return { ...state, selectedRows: new Set() };
    default:
      return state;
  }
}

function useViewport(
  columns: Column[],
  rows: Row[],
  rowHeight: number,
  containerHeight: number,
  containerWidth: number
) {
  const [viewport, dispatchViewport] = useReducer(viewportReducer, {
    scrollTop: 0,
    scrollLeft: 0,
    containerHeight,
    containerWidth,
  });

  const virtualization = useMemo((): VirtualizationState => {
    const visibleRows = calculateVisibleRows(
      viewport.scrollTop,
      rowHeight,
      rows.length,
      viewport.containerHeight,
      5
    );
    const visibleColumns = calculateVisibleColumns(
      viewport.scrollLeft,
      columns,
      viewport.containerWidth,
      2
    );
    return {
      visibleRowStart: visibleRows.start,
      visibleRowEnd: visibleRows.end,
      visibleColumnStart: visibleColumns.start,
      visibleColumnEnd: visibleColumns.end,
      overscan: 5,
    };
  }, [viewport, columns, rows.length, rowHeight]);

  const totalWidth = useMemo(() => calculateTotalWidth(columns), [columns]);
  const totalHeight = useMemo(() => calculateTotalHeight(rows.length, rowHeight), [rows.length, rowHeight]);

  const updateScroll = useCallback((scrollTop: number, scrollLeft: number) => {
    dispatchViewport({ type: 'UPDATE_SCROLL', payload: { scrollTop, scrollLeft } });
  }, []);

  const updateSize = useCallback((containerHeight: number, containerWidth: number) => {
    dispatchViewport({ type: 'UPDATE_SIZE', payload: { containerHeight, containerWidth } });
  }, []);

  return { viewport, virtualization, totalWidth, totalHeight, updateScroll, updateSize };
}

function useInteractions() {
  const [interaction, dispatchInteraction] = useReducer(interactionReducer, {
    focusedCell: null,
    selectedRows: new Set<string>(),
  });

  const setFocus = useCallback((rowId: string, columnKey: string) => {
    dispatchInteraction({ type: 'SET_FOCUS', payload: { rowId, columnKey } });
  }, []);

  const toggleSelection = useCallback((rowId: string) => {
    dispatchInteraction({ type: 'TOGGLE_SELECTION', payload: rowId });
  }, []);

  const clearSelection = useCallback(() => {
    dispatchInteraction({ type: 'CLEAR_SELECTION' });
  }, []);

  return { interaction, setFocus, toggleSelection, clearSelection };
}

function usePerformanceMetrics(enabled: boolean = false): PerformanceMetrics | null {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const scrollStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled) return;

    const measureFPS = () => {
      frameCountRef.current++;
      const now = performance.now();
      if (now - lastTimeRef.current >= 1000) {
        const fps = (frameCountRef.current * 1000) / (now - lastTimeRef.current);
        setMetrics(prev => ({ ...prev, fps } as PerformanceMetrics));
        frameCountRef.current = 0;
        lastTimeRef.current = now;
      }
      requestAnimationFrame(measureFPS);
    };

    const handleScroll = () => {
      if (scrollStartRef.current === null) {
        scrollStartRef.current = performance.now();
      }
    };

    const handleScrollEnd = () => {
      if (scrollStartRef.current !== null) {
        const latency = performance.now() - scrollStartRef.current;
        setMetrics(prev => ({ ...prev, scrollLatency: latency } as PerformanceMetrics));
        scrollStartRef.current = null;
      }
    };

    const measureMemory = () => {
      if ('memory' in performance) {
        setMetrics(prev => ({
          ...prev,
          memoryUsage: (performance as any).memory.usedJSHeapSize,
        } as PerformanceMetrics));
      }
    };

    requestAnimationFrame(measureFPS);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('scrollend', handleScrollEnd, true);
    const memoryInterval = setInterval(measureMemory, 5000);

    return () => {
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('scrollend', handleScrollEnd, true);
      clearInterval(memoryInterval);
    };
  }, [enabled]);

  return metrics;
}

// Main Component
const DataGrid: React.FC<DataGridProps> = ({
  columns,
  rows,
  rowHeight,
  containerHeight,
  containerWidth,
  onCellClick,
  onSelectionChange,
}) => {
  const gridRef = useRef<HTMLDivElement>(null);
  const scrollableRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef<HTMLDivElement>(null);

  const { virtualization, totalWidth, totalHeight, updateScroll } = useViewport(
    columns,
    rows,
    rowHeight,
    containerHeight,
    containerWidth
  );

  const { interaction, setFocus, toggleSelection } = useInteractions();

  const metrics = usePerformanceMetrics(process.env.NODE_ENV === 'development');

  const pinnedColumns = useMemo(() => columns.filter(col => col.pinned === 'left'), [columns]);
  const scrollableColumns = useMemo(() => columns.filter(col => !col.pinned), [columns]);

  const pinnedColumnPositions = useMemo(() => {
    const positions: number[] = [];
    let cumulative = 0;
    pinnedColumns.forEach(col => {
      positions.push(cumulative);
      cumulative += col.width;
    });
    return positions;
  }, [pinnedColumns]);

  const handleScroll = useCallback(() => {
    if (scrollableRef.current) {
      const { scrollTop, scrollLeft } = scrollableRef.current;
      requestAnimationFrame(() => {
        updateScroll(scrollTop, scrollLeft);
        if (pinnedRef.current) {
          pinnedRef.current.scrollTop = scrollTop;
        }
      });
    }
  }, [updateScroll]);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      if (!interaction.focusedCell) return;

      const { rowId, columnKey } = interaction.focusedCell;
      const currentRowIndex = rows.findIndex(row => row.id === rowId);
      const currentColIndex = columns.findIndex(col => col.key === columnKey);

      let newRowIndex = currentRowIndex;
      let newColIndex = currentColIndex;

      switch (event.key) {
        case 'ArrowUp':
          newRowIndex = Math.max(0, currentRowIndex - 1);
          break;
        case 'ArrowDown':
          newRowIndex = Math.min(rows.length - 1, currentRowIndex + 1);
          break;
        case 'ArrowLeft':
          newColIndex = Math.max(0, currentColIndex - 1);
          break;
        case 'ArrowRight':
          newColIndex = Math.min(columns.length - 1, currentColIndex + 1);
          break;
        case 'Home':
          if (event.ctrlKey) {
            newRowIndex = 0;
          } else {
            newColIndex = 0;
          }
          break;
        case 'End':
          if (event.ctrlKey) {
            newRowIndex = rows.length - 1;
          } else {
            newColIndex = columns.length - 1;
          }
          break;
        case 'PageUp':
          newRowIndex = Math.max(0, currentRowIndex - Math.floor(containerHeight / rowHeight));
          break;
        case 'PageDown':
          newRowIndex = Math.min(
            rows.length - 1,
            currentRowIndex + Math.floor(containerHeight / rowHeight)
          );
          break;
        case 'Enter':
        case ' ':
          toggleSelection(rowId);
          onSelectionChange?.(Array.from(interaction.selectedRows));
          break;
        default:
          return;
      }

      event.preventDefault();
      const newRowId = rows[newRowIndex].id;
      const newColumnKey = columns[newColIndex].key;
      setFocus(newRowId, newColumnKey);

      if (scrollableRef.current) {
        const cellTop = newRowIndex * rowHeight;
        const cellLeft = columns.slice(0, newColIndex).reduce((sum, col) => sum + col.width, 0);
        scrollableRef.current.scrollTop = Math.max(0, cellTop - containerHeight / 2);
        scrollableRef.current.scrollLeft = Math.max(0, cellLeft - containerWidth / 2);
      }
    },
    [interaction, rows, columns, rowHeight, containerHeight, containerWidth, setFocus, toggleSelection, onSelectionChange]
  );

  const visibleRows = rows.slice(virtualization.visibleRowStart, virtualization.visibleRowEnd + 1);
  const scrollableStart = Math.max(0, virtualization.visibleColumnStart - pinnedColumns.length);
  const scrollableEnd = Math.min(scrollableColumns.length - 1, virtualization.visibleColumnEnd - pinnedColumns.length);
  const visibleColumns = scrollableColumns.slice(scrollableStart, scrollableEnd + 1);

  return (
    <div
      ref={gridRef}
      className="relative overflow-hidden border"
      style={{ width: containerWidth, height: containerHeight }}
      role="grid"
      aria-rowcount={rows.length}
      aria-colcount={columns.length}
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Pinned columns container */}
      <div ref={pinnedRef} className="absolute left-0 top-0 z-10 bg-white border-r overflow-auto" style={{ height: containerHeight, width: pinnedColumns.reduce((sum, col) => sum + col.width, 0) }}>
        <div style={{ height: totalHeight, position: 'relative' }}>
          {pinnedColumns.map((col, index) => (
            <div
              key={col.key}
              className="absolute top-0 border-b border-r"
              style={{
                left: pinnedColumnPositions[index],
                width: col.width,
                height: containerHeight,
              }}
            >
              {/* Header */}
              <div className="sticky top-0 bg-gray-100 border-b p-2 font-semibold" role="columnheader">
                {col.label}
              </div>
              {/* Cells */}
              {visibleRows.map((row, rowIndex) => (
                <div
                  key={row.id}
                  className="border-b p-2"
                  style={{ height: rowHeight, top: (virtualization.visibleRowStart + rowIndex) * rowHeight }}
                  role="gridcell"
                  aria-rowindex={virtualization.visibleRowStart + rowIndex + 1}
                  aria-colindex={index + 1}
                  tabIndex={interaction.focusedCell?.rowId === row.id && interaction.focusedCell?.columnKey === col.key ? 0 : -1}
                  onClick={() => {
                    setFocus(row.id, col.key);
                    onCellClick?.(row.id, col.key);
                  }}
                >
                  {row[col.key]}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Scrollable area */}
      <div
        ref={scrollableRef}
        className="overflow-auto"
        style={{
          width: containerWidth,
          height: containerHeight,
          paddingLeft: pinnedColumns.reduce((sum, col) => sum + col.width, 0),
        }}
        onScroll={handleScroll}
      >
        <div style={{ width: totalWidth, height: totalHeight, position: 'relative' }}>
          {/* Scrollable headers */}
          {scrollableColumns.map((col, colIndex) => (
            <div
              key={col.key}
              className="absolute top-0 bg-gray-100 border-b border-r p-2 font-semibold"
              style={{
                left: columns.slice(0, pinnedColumns.length + colIndex).reduce((sum, c) => sum + c.width, 0),
                width: col.width,
              }}
              role="columnheader"
            >
              {col.label}
            </div>
          ))}

          {/* Scrollable cells */}
          {visibleRows.map((row, rowIndex) =>
            visibleColumns
              .filter(col => !col.pinned)
              .map((col, colIndex) => (
                <div
                  key={`${row.id}-${col.key}`}
                  className="absolute border-b border-r p-2"
                  style={{
                    left: columns.slice(0, pinnedColumns.length + (scrollableStart + colIndex)).reduce((sum, c) => sum + c.width, 0),
                    top: (virtualization.visibleRowStart + rowIndex) * rowHeight,
                    width: col.width,
                    height: rowHeight,
                  }}
                  role="gridcell"
                  aria-rowindex={virtualization.visibleRowStart + rowIndex + 1}
                  aria-colindex={pinnedColumns.length + (scrollableStart + colIndex) + 1}
                  tabIndex={interaction.focusedCell?.rowId === row.id && interaction.focusedCell?.columnKey === col.key ? 0 : -1}
                  onClick={() => {
                    setFocus(row.id, col.key);
                    onCellClick?.(row.id, col.key);
                  }}
                >
                  {row[col.key]}
                </div>
              ))
          )}
        </div>
      </div>

      {/* Debug overlay for performance metrics */}
      {metrics && (
        <div className="absolute top-0 right-0 bg-black text-white p-2 text-xs">
          FPS: {metrics.fps.toFixed(1)} | Latency: {metrics.scrollLatency.toFixed(1)}ms
          {metrics.memoryUsage && ` | Memory: ${(metrics.memoryUsage / 1024 / 1024).toFixed(1)}MB`}
        </div>
      )}
    </div>
  );
};

// Demo App
const sampleColumns: Column[] = [
  { key: 'id', label: 'ID', width: 100, pinned: 'left' },
  { key: 'name', label: 'Name', width: 200 },
  { key: 'email', label: 'Email', width: 250 },
  { key: 'age', label: 'Age', width: 100 },
  { key: 'city', label: 'City', width: 150 },
];

const sampleRows: Row[] = Array.from({ length: 1000 }, (_, i) => ({
  id: `row-${i}`,
  name: `User ${i}`,
  email: `user${i}@example.com`,
  age: 20 + (i % 50),
  city: ['New York', 'London', 'Tokyo', 'Paris', 'Berlin'][i % 5],
}));

function App() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold mb-4">DataGrid Demo</h1>
      <div className="bg-white p-4 rounded shadow">
        <DataGrid
          columns={sampleColumns}
          rows={sampleRows}
          rowHeight={40}
          containerHeight={600}
          containerWidth={1000}
          onCellClick={(rowId, columnKey) => console.log(`Clicked ${rowId} - ${columnKey}`)}
          onSelectionChange={(selected) => console.log('Selected rows:', selected)}
        />
      </div>
    </div>
  );
}

export default App;