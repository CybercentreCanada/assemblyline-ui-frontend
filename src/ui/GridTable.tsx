import type {
  PaperProps,
  TableBodyProps,
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps
} from '@mui/material';
import { Paper, Table, TableBody, TableCell, TableHead, TableRow, TableSortLabel, styled } from '@mui/material';
import type { InferAppNavigationPropsFromPath } from 'core/router';
import { AppLink, useAppNavigate, useAppSearchSnapshot } from 'core/router';
import type { FC } from 'react';
import React, { forwardRef, memo } from 'react';
import type SimpleSearchQuery from 'ui/SearchBar/simple-search-query';

interface StyledPaperProps extends PaperProps {
  component?: any;
  paper?: boolean;
}

export const StyledPaper: FC<StyledPaperProps> = memo(
  styled(
    forwardRef(({ component, ...other }: StyledPaperProps, ref) => (
      <Paper component={component} {...other} ref={ref} />
    )),
    { shouldForwardProp: prop => prop !== 'paper' }
  )<StyledPaperProps>(({ theme, paper = false }) => ({
    // backgroundColor: theme.palette.mode === 'dark' ? '#0000001A' : '#FFFFFF1A',
    backgroundColor: paper
      ? theme.palette.mode === 'dark'
        ? '#00000010'
        : '#FFFFFF06'
      : theme.palette.mode === 'dark'
        ? '#FFFFFF10'
        : '#00000006'
  }))
);

interface GridTableProps extends TableProps {
  component?: React.ElementType<any>;
  columns?: number;
  paper?: boolean;
}

export const GridTable: FC<GridTableProps> = memo(
  styled(
    ({ component = 'div', size = 'small', paper = false, ...other }: GridTableProps) => (
      <Table size={size} {...other} component={component} />
    ),
    {
      shouldForwardProp: prop => prop !== 'columns' && prop !== 'paper'
    }
  )<GridTableProps>(({ theme, columns, paper = false }) => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${columns}, auto)`,
    gridAutoFlow: 'row',
    alignItems: 'stretch',
    overflowX: 'auto',
    backgroundColor: paper
      ? theme.palette.mode === 'dark'
        ? theme.palette.background.default
        : theme.palette.background.paper
      : theme.palette.mode === 'dark'
        ? theme.palette.background.paper
        : theme.palette.background.default,
    '&>*>*>*.MuiTableCell-head': {
      backgroundColor: paper
        ? theme.palette.mode === 'dark'
          ? '#383838'
          : '#F6F6F6'
        : theme.palette.mode === 'dark'
          ? '#494949'
          : '#F3F3F3'
    }
  }))
);

interface GridTableHeadProps extends TableHeadProps {
  component?: React.ElementType<any>;
}

export const GridTableHead: FC<GridTableHeadProps> = memo(
  styled(({ component = 'div', ...other }: GridTableHeadProps) => (
    <TableHead component={component} {...other} />
  ))<GridTableHeadProps>(() => ({
    display: 'contents'
  }))
);

interface GridTableBodyProps extends TableBodyProps {
  component?: React.ElementType<any>;
  alternating?: boolean;
}

export const GridTableBody: FC<GridTableBodyProps> = memo(
  styled(({ component = 'div', ...other }: GridTableBodyProps) => <TableBody component={component} {...other} />, {
    shouldForwardProp: prop => prop !== 'alternating'
  })<GridTableBodyProps>(({ theme, alternating = false }) => ({
    display: 'contents',
    '&>*:last-child>*': {
      borderBottom: 'none'
    },
    ...(alternating && {
      '&>*:nth-of-type(even)>*': {
        backgroundColor: theme.palette.mode === 'dark' ? '#FFFFFF0A' : '#00000008'
      }
    })
  }))
);

interface GridTableRowProps extends TableRowProps {
  component?: React.ElementType<any>;
}

export const GridTableRow: FC<GridTableRowProps> = memo(
  styled(({ component = 'div', ...other }: GridTableRowProps) => <TableRow component={component} {...other} />, {
    shouldForwardProp: prop => prop !== 'hover' && prop !== 'selected'
  })<GridTableRowProps>(({ theme, hover = false, selected = false }) => ({
    display: 'contents',
    ...(hover && {
      '&:hover>div': {
        backgroundColor: theme.palette.action.hover
      }
    }),
    ...(selected && {
      '&>div': {
        backgroundColor: theme.palette.action.selected
      }
    })
  }))
);

export type GridLinkRowProps<Origin extends AppRoute['path'] = AppRoute['path']> = GridTableRowProps &
  InferAppNavigationPropsFromPath<Origin> & {
    component?: never;
  };

export const GridLinkRow: FC<GridLinkRowProps> = memo(
  styled(({ nav = null, navDeps = null, ...other }: GridLinkRowProps) => (
    <GridTableRow {...(other as GridLinkRowProps)} {...(!nav ? null : { component: AppLink, nav, navDeps })} />
  ))<GridLinkRowProps>(() => ({
    cursor: 'pointer',
    textDecoration: 'none'
  }))
);

interface GridTableCellProps extends TableCellProps {
  breakable?: boolean;
  center?: boolean;
  hidden?: boolean;
}

export const GridTableCell: FC<GridTableCellProps> = memo(
  styled(
    ({ children, component = 'div', ...other }: GridTableCellProps) => (
      <TableCell {...other} component={component}>
        <div>{children}</div>
      </TableCell>
    ),
    {
      shouldForwardProp: prop => prop !== 'breakable' && prop !== 'center' && prop !== 'hidden'
    }
  )<GridTableCellProps>(({ theme, breakable = false, center = false, hidden = false }) => ({
    '&.MuiTableCell-root': {
      display: 'grid',
      alignItems: 'center',
      paddingRight: theme.spacing(1),
      paddingLeft: theme.spacing(1),
      ...(center && {
        justifyContent: 'center'
      }),
      ...(breakable && {
        [theme.breakpoints.up('md')]: {
          wordBreak: 'break-word'
        }
      }),
      ...(hidden && {
        '&>div': {
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }
      })
    },
    '&.MuiTableCell-head': {
      whiteSpace: 'nowrap'
    }
  }))
);

interface SortableGridHeaderCellProps extends GridTableCellProps {
  allowSort?: boolean;
  query?: SimpleSearchQuery;
  sortField: string;
  sortName?: string;
  inverted?: boolean;
  onSort?: (event: React.MouseEvent<HTMLSpanElement, MouseEvent>, value: { name: string; field: string }) => void;
}

export const SortableGridHeaderCell: FC<SortableGridHeaderCellProps> = memo(
  ({
    allowSort = true,
    children,
    query = null,
    sortField,
    sortName: sortNameProp = 'sort',
    inverted = false,
    onSort = null,
    ...other
  }: SortableGridHeaderCellProps) => {
    const search = useAppSearchSnapshot<'/search'>();
    const navigate = useAppNavigate();

    const sortName = sortNameProp as 'sort';
    const routeSort = search.get(sortName) as unknown;
    const curSort = query ? query.get(sortName) : typeof routeSort === 'string' ? routeSort : null;
    const active = !!curSort?.includes(sortField);
    const ascending = inverted ? 'asc' : 'desc';
    const descending = inverted ? 'desc' : 'asc';
    const dir = active && curSort?.includes(ascending) ? ascending : descending;

    const triggerSort = (event: React.MouseEvent<HTMLSpanElement, MouseEvent>) => {
      const nextSortValue =
        active && !curSort?.includes(ascending) ? `${sortField} ${ascending}` : `${sortField} ${descending}`;

      if (onSort) {
        onSort(event, { name: sortName, field: nextSortValue });
      } else {
        const nextSearch = search.set(s => ({ ...s, [sortName]: nextSortValue }));
        navigate
          .here<'/search'>()
          .update(s => ({ ...s, search: { ...s.search, [sortName]: nextSearch.get(sortName) } }));
      }
    };

    return (
      <GridTableCell {...other}>
        {allowSort ? (
          <TableSortLabel active={active} direction={dir} onClick={triggerSort}>
            {children}
          </TableSortLabel>
        ) : (
          children
        )}
      </GridTableCell>
    );
  }
);
