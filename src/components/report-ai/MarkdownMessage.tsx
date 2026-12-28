import { Fragment, type ReactNode } from 'react';

interface MarkdownMessageProps {
    text: string;
    className?: string;
}

export function normalizeAiMarkdown(value: string): string {
    return value
        .replace(/\r\n?/g, '\n')
        .replace(/\\n/g, '\n')
        .replace(/\\[ \t]*\n/g, '\n')
        .replace(/\\([\\`*{}\[\]()#+\-.!_>])/g, '$1')
        .trim();
}

function inlineMarkdown(value: string): ReactNode[] {
    const pattern = /(\*\*[^*\n]+\*\*|__[^_\n]+__|`[^`\n]+`|\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)|\*[^*\n]+\*|_[^_\n]+_)/g;
    const result: ReactNode[] = [];
    let cursor = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(value)) !== null) {
        if (match.index > cursor) result.push(value.slice(cursor, match.index));
        const token = match[0];
        const key = `${match.index}-${token}`;

        if ((token.startsWith('**') && token.endsWith('**')) || (token.startsWith('__') && token.endsWith('__'))) {
            result.push(<strong key={key}>{token.slice(2, -2)}</strong>);
        } else if (token.startsWith('`')) {
            result.push(<code key={key}>{token.slice(1, -1)}</code>);
        } else if (token.startsWith('[')) {
            const link = /^\[([^\]]+)]\((https?:\/\/[^)]+)\)$/.exec(token);
            result.push(
                link ? (
                    <a key={key} href={link[2]} target="_blank" rel="noreferrer">
                        {link[1]}
                    </a>
                ) : (
                    token
                ),
            );
        } else {
            result.push(<em key={key}>{token.slice(1, -1)}</em>);
        }
        cursor = pattern.lastIndex;
    }

    if (cursor < value.length) result.push(value.slice(cursor));
    return result;
}

function renderWithBreaks(value: string): ReactNode[] {
    return value.split('\n').map((line, index) => (
        <Fragment key={`${index}-${line}`}>
            {index > 0 && <br />}
            {inlineMarkdown(line)}
        </Fragment>
    ));
}

export default function MarkdownMessage({ text, className = '' }: MarkdownMessageProps) {
    const lines = normalizeAiMarkdown(text).split('\n');
    const content: ReactNode[] = [];

    for (let index = 0; index < lines.length;) {
        const line = lines[index].trimEnd();
        if (!line.trim()) {
            index += 1;
            continue;
        }

        const heading = /^(#{1,6})\s+(.+)$/.exec(line.trimStart());
        if (heading) {
            const level = Math.min(heading[1].length, 4);
            const Heading = `h${level}` as keyof React.JSX.IntrinsicElements;
            content.push(<Heading key={`heading-${index}`}>{inlineMarkdown(heading[2])}</Heading>);
            index += 1;
            continue;
        }

        const unordered = /^\s*[-+*]\s+(.+)$/.exec(line);
        const ordered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
        if (unordered || ordered) {
            const items: ReactNode[] = [];
            const isOrdered = Boolean(ordered);
            while (index < lines.length) {
                const item = (isOrdered ? /^\s*\d+[.)]\s+(.+)$/ : /^\s*[-+*]\s+(.+)$/).exec(lines[index]);
                if (!item) break;
                items.push(<li key={`item-${index}`}>{inlineMarkdown(item[1])}</li>);
                index += 1;
            }
            content.push(isOrdered ? <ol key={`list-${index}`}>{items}</ol> : <ul key={`list-${index}`}>{items}</ul>);
            continue;
        }

        const quote = /^\s*>\s?(.+)$/.exec(line);
        if (quote) {
            content.push(<blockquote key={`quote-${index}`}>{inlineMarkdown(quote[1])}</blockquote>);
            index += 1;
            continue;
        }

        const paragraph = [line.trim()];
        index += 1;
        while (index < lines.length && lines[index].trim() && !/^(\s*#{1,6}\s+|\s*[-+*]\s+|\s*\d+[.)]\s+|\s*>\s?)/.test(lines[index])) {
            paragraph.push(lines[index].trim());
            index += 1;
        }
        content.push(<p key={`paragraph-${index}`}>{renderWithBreaks(paragraph.join('\n'))}</p>);
    }

    return <div className={`ai-markdown ${className}`.trim()}>{content}</div>;
}
