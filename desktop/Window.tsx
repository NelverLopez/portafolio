import React from 'react';
import { Rnd } from 'react-rnd';
import { Maximize2, Minimize2, Minus, X, ArrowLeft } from 'lucide-react';
import { getApp } from './apps';
import { renderApp } from './content';
import { useDesktop } from './store';

interface Props {
  id: string;
  mobile: boolean;
  taskbarH: number;
}

const WindowView: React.FC<Props> = ({ id, mobile, taskbarH }) => {
  const win = useDesktop((s) => s.wins[id]);
  const active = useDesktop((s) => s.activeId === id);
  const { focusApp, closeApp, minimizeApp, toggleMax, setGeometry } = useDesktop.getState();
  const app = getApp(id);
  if (!win || !app) return null;
  const Icon = app.icon;

  const hidden = win.minimized ? { display: 'none' } : undefined;

  if (mobile) {
    return (
      <section
        className="dk-win dk-win-mobile"
        style={{ zIndex: win.z, bottom: taskbarH, ...hidden }}
        aria-label={app.title}
      >
        <header className="dk-titlebar">
          <button className="dk-tb-btn" onClick={() => closeApp(id)} aria-label="Volver">
            <ArrowLeft size={18} />
          </button>
          <span className="dk-title">{app.title}</span>
        </header>
        <div className="dk-win-body">{renderApp(id)}</div>
      </section>
    );
  }

  const max = win.maximized;
  return (
    <Rnd
      className={'dk-win' + (active ? ' dk-win-active' : '')}
      style={{ zIndex: win.z, display: 'flex', flexDirection: 'column', ...hidden }}
      size={max ? { width: '100%', height: '100%' } : { width: win.w, height: win.h }}
      position={max ? { x: 0, y: 0 } : { x: win.x, y: win.y }}
      minWidth={320}
      minHeight={200}
      bounds="parent"
      dragHandleClassName="dk-titlebar"
      disableDragging={max}
      enableResizing={!max}
      onMouseDown={() => focusApp(id)}
      onDragStop={(_e, d) => setGeometry(id, { x: d.x, y: d.y })}
      onResizeStop={(_e, _dir, ref, _delta, pos) =>
        setGeometry(id, { w: ref.offsetWidth, h: ref.offsetHeight, x: pos.x, y: pos.y })
      }
    >
      <header className="dk-titlebar" onDoubleClick={() => toggleMax(id)}>
        <Icon size={15} style={{ color: app.color }} />
        <span className="dk-title">{app.title}</span>
        <div className="dk-tb-actions">
          <button className="dk-tb-btn" onClick={() => minimizeApp(id)} aria-label="Minimizar">
            <Minus size={15} />
          </button>
          <button className="dk-tb-btn" onClick={() => toggleMax(id)} aria-label={max ? 'Restaurar' : 'Maximizar'}>
            {max ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
          <button className="dk-tb-btn dk-tb-close" onClick={() => closeApp(id)} aria-label="Cerrar">
            <X size={16} />
          </button>
        </div>
      </header>
      <div className="dk-win-body">{renderApp(id)}</div>
    </Rnd>
  );
};

export default WindowView;
