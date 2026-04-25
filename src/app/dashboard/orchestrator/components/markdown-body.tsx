import { styled } from '@mui/material/styles';

const MarkdownBody = styled('div')(({ theme }) => ({
  fontSize: 14,
  lineHeight: 1.7,
  color: 'inherit',
  wordBreak: 'break-word',
  '& p': { margin: '0 0 8px 0', '&:last-child': { marginBottom: 0 } },
  '& strong': { fontWeight: 600 },
  '& em': { fontStyle: 'italic' },
  '& ul, & ol': { paddingLeft: 20, margin: '0 0 8px 0' },
  '& li': { marginBottom: 2 },
  '& code': {
    fontFamily: "Inconsolata, Monaco, Consolas, 'Courier New', Courier, monospace",
    fontSize: 12,
    background: theme.palette.action.hover,
    borderRadius: 3,
    padding: '1px 4px',
  },
  '& pre': {
    background: theme.palette.action.hover,
    borderRadius: 6,
    padding: '8px 12px',
    overflowX: 'auto',
    marginBottom: 8,
    '& code': { background: 'none', padding: 0 },
  },
  '& a': { color: theme.palette.primary.main },
  '& h1, & h2, & h3': { fontWeight: 600, margin: '12px 0 4px' },
  '& table': {
    display: 'block',
    maxWidth: '100%',
    overflowX: 'auto',
    borderCollapse: 'collapse',
    marginBottom: 8,
    fontSize: 13,
  },
  '& th, & td': {
    border: `1px solid ${theme.palette.divider}`,
    padding: '6px 10px',
    textAlign: 'left',
    whiteSpace: 'nowrap',
  },
  '& th': {
    fontWeight: 600,
    background: theme.palette.action.hover,
  },
  '& tr:nth-of-type(even)': {
    background: theme.palette.action.hover,
  },
}));

export default MarkdownBody;
