import { StyleSheet, View } from 'react-native';
import { Text } from '@/components/finance-ui';
import { palette } from '@/lib/flowlary';

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\n]+\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') || part.startsWith('__') && part.endsWith('__')) {
      return <Text key={index} style={styles.bold}>{part.slice(2, -2)}</Text>;
    }
    if (part.startsWith('`') && part.endsWith('`')) return <Text key={index} style={styles.code}>{part.slice(1, -1)}</Text>;
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) return <Text key={index} style={{ fontStyle: 'italic' }}>{part.slice(1, -1)}</Text>;
    return part;
  });
}

export function ChatMarkdown({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let inCode = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (/^```/.test(line)) { inCode = !inCode; continue; }
    if (!line) continue;
    if (inCode) { blocks.push(<Text key={i} style={styles.code}>{lines[i]}</Text>); continue; }
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(line)) { blocks.push(<View key={i} style={styles.rule} />); continue; }
    const heading = line.match(/^#{1,6}\s+(.+)$/);
    if (heading) { blocks.push(<Text key={i} accessibilityRole="header" style={styles.heading}>{inline(heading[1])}</Text>); continue; }
    const list = line.match(/^(?:[-*+]\s+|(\d+)[.)]\s+)(.+)$/);
    if (list) {
      blocks.push(<View key={i} style={styles.listRow}><Text style={styles.marker}>{list[1] ? `${list[1]}.` : '•'}</Text>
        <Text style={styles.body}>{inline(list[2])}</Text></View>);
      continue;
    }
    const paragraph = [line.replace(/^>\s?/, '')];
    while (i + 1 < lines.length && lines[i + 1].trim() && !/^(?:#{1,6}\s|[-*+]\s|\d+[.)]\s|```|>|-{3,}|\*{3,}|_{3,})/.test(lines[i + 1].trim())) {
      paragraph.push(lines[++i].trim());
    }
    blocks.push(<Text key={i} style={styles.body}>{inline(paragraph.join(' '))}</Text>);
  }
  return <View style={styles.blocks}>{blocks}</View>;
}

const styles = StyleSheet.create({
  blocks: { gap: 3, minWidth: 0 },
  body: { color: palette.ink, fontSize: 15, lineHeight: 21, flexShrink: 1 },
  heading: { color: palette.deep, fontSize: 17, lineHeight: 22, fontWeight: '700', marginTop: 4 },
  bold: { fontWeight: '700', color: palette.deep },
  code: { color: palette.deep, backgroundColor: '#E5EBDE', fontSize: 14 },
  listRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  marker: { color: palette.green, fontSize: 15, lineHeight: 23, minWidth: 16 },
  rule: { height: 1, backgroundColor: palette.line, marginVertical: 3 },
});
