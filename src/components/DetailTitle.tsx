import { Fragment } from 'react';

const segmenter = new Intl.Segmenter('zh', { granularity: 'word' });
// Keep compound names and terms together even when the dictionary splits them.
const compounds = /(微信|开发者|创新工坊|阶跃星辰|数字组织|时间表|向量数据库|铺路石|久牵|管理学|小城市|一个人|我记下了)/u;

export default function DetailTitle({ title, locale }: { title: string; locale: string }) {
  if (locale !== 'zh') return <h1>{title}</h1>;

  // Spaces and punctuation already provide breaks. Add optional word boundaries
  // inside longer Chinese runs without changing the copied or accessible text.
  return (
    <h1 className="chinese-title">
      {title.split(/(\p{Script=Han}{7,})/u).map((part, index) => {
        if (index % 2 === 0) return part;
        const words = part.split(compounds).flatMap((text, i) =>
          i % 2 ? [text] : Array.from(segmenter.segment(text), (word) => word.segment),
        );
        return (
          <Fragment key={index}>
            {words.map((word, i) => (
              <Fragment key={i}>{i > 0 && word.length > 1 && <wbr />}{word}</Fragment>
            ))}
          </Fragment>
        );
      })}
    </h1>
  );
}
