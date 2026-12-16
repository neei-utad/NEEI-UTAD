import { html, useEffect, useRef, useState } from "./react.js?v=2026.12.1";
import { motion, MotionConfig, useTilt } from "./motion.js?v=2026.12.1";
import { Badge, SafeImage } from "./components.js?v=2026.12.1";

const SPRING = { type: "spring", stiffness: 210, damping: 24 };

// janela com a foto em grande; com backImage roda para mostrar as costas
export function Lightbox({ item, onClose }) {
  const dialogRef = useRef(null);
  const tilt = useTilt({ max: 10 });
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    const opener = document.activeElement;
    dialogRef.current.showModal();
    return () => opener?.focus({ preventScroll: true });
  }, []);

  // o Esc passa pelo estado para a animação de saída correr
  const handleCancel = (event) => {
    event.preventDefault();
    onClose();
  };

  return html`
    <${MotionConfig} reducedMotion="user">
      <${motion.dialog}
        ref=${dialogRef}
        className="hub-lightbox"
        aria-label=${item.title}
        initial=${{ opacity: 0 }}
        animate=${{ opacity: 1 }}
        exit=${{ opacity: 0 }}
        transition=${{ duration: 0.2 }}
        onCancel=${handleCancel}
        onClose=${onClose}
        onClick=${(event) => event.target === event.currentTarget && onClose()}
      >
        <${motion.div}
          style=${{ transformPerspective: 1200, maxWidth: "100%" }}
          initial=${{ y: 60, scale: 0.8, rotateX: 28, rotateY: -14 }}
          animate=${{ y: 0, scale: 1, rotateX: 0, rotateY: 0 }}
          exit=${{ y: 30, scale: 0.92, rotateX: -12, transition: { duration: 0.18 } }}
          transition=${SPRING}
        >
          <${motion.div} ref=${tilt.ref} style=${tilt.style} ...${tilt.handlers} className="hub-window">
            <div className="hub-window-bar">
              <h2>${item.title}</h2>
              <button type="button" className="hub-window-btn" aria-label="Fechar" onClick=${onClose}>
                <i className="bi bi-x-lg" aria-hidden="true"></i>
              </button>
            </div>
            <${motion.div}
              className="hub-window-flip"
              style=${{ transformPerspective: 1200 }}
              initial=${false}
              animate=${{ rotateY: flipped ? 180 : 0 }}
              transition=${SPRING}
            >
              <${SafeImage} src=${item.image} alt=${item.title} />
              ${item.backImage &&
              html`<${SafeImage} src=${item.backImage} alt=${`${item.title}, costas`} className="hub-window-back" />`}
            <//>
            <div className="hub-window-foot">
              <span>${item.year}</span>
              ${item.backImage &&
              html`
                <button type="button" className="hub-window-btn" onClick=${() => setFlipped(!flipped)}>
                  <i className="bi bi-arrow-repeat" aria-hidden="true"></i> ${flipped ? "Ver frente" : "Ver costas"}
                </button>
              `}
              <${Badge}>${item.price || item.tag}<//>
            </div>
          <//>
        <//>
      <//>
    <//>
  `;
}
