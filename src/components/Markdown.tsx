import ReactMarkdown from 'react-markdown'

export function Markdown({ source }: { source: string }) {
  return <div className="markdown">
    <ReactMarkdown skipHtml disallowedElements={['img']}
      components={{
        a: ({ href, children }) => href
          ? <a href={href} rel="noreferrer noopener" target="_blank">{children}</a>
          : <span>{children}</span>,
      }}
    >{source}</ReactMarkdown>
  </div>
}
