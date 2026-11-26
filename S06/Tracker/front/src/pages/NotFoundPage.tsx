import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFoundPage({
  title = 'Страница не найдена',
  description = 'Такой страницы не существует. Возможно, адрес был изменён или указан с ошибкой.',
  embedded = false,
}: {
  title?: string;
  description?: string;
  embedded?: boolean;
}) {
  return <div className={`not-found ${embedded ? 'not-found-embedded' : ''}`}>
    <div className="not-found-icon"><Compass size={26} /></div>
    {!embedded && <div className="eyebrow">ОШИБКА 404</div>}
    <h1>{title}</h1><p>{description}</p>
    <Link to="/users" className="button button-primary"><ArrowLeft size={16} /> К участникам</Link>
  </div>;
}
