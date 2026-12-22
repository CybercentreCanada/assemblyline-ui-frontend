import LibraryBooksIcon from '@mui/icons-material/LibraryBooks';
import useALContext from 'core/config/useALContext';
import { createAppRoute } from 'core/router';
import { TableOfContentLayout, useTableOfContent } from 'features/table-of-content/table-of-content.providers';
import React, { memo, useCallback, useEffect, useMemo } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import type { LibraryFormStore } from 'routes/development-library/contexts/form';
import { FormProvider, LIBRARY_TAB_VALUES, useForm } from 'routes/development-library/contexts/form';
import { DateTimeSection } from 'routes/development-library/sections/DateTime';
import { HashParamsSection } from 'routes/development-library/sections/HashParams';
import { InputsSection } from 'routes/development-library/sections/Inputs';
import { LayoutSection } from 'routes/development-library/sections/Layout';
import { ListSection } from 'routes/development-library/sections/List';
import { ListInputsSection } from 'routes/development-library/sections/ListInputs';
import { PathParamsSection } from 'routes/development-library/sections/PathParams';
import { SearchParamsSection } from 'routes/development-library/sections/search-params/SearchParams';
import { PageHeader } from 'ui/layouts/PageHeader';
import { PageLayout } from 'ui/layouts/PageLayout';
import type { PageNavigationItemProp } from 'ui/layouts/PageNavigation';
import { PageNavigation } from 'ui/layouts/PageNavigation';
import SimpleSearchQuery from 'ui/SearchBar/simple-search-query';

type LibraryTab = LibraryFormStore['state']['tab'];
type ComponentsState = LibraryFormStore['components'];

type LibraryPageContentInnerProps = {
  tab: LibraryTab;
  components: ComponentsState;
};

const LibraryPageContentInner = memo(({ tab, components }: LibraryPageContentInnerProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { rootRef, headerRef, Anchors, ActiveAnchor, scrollTo } = useTableOfContent();

  const selectedName = components?.[tab]?.name ?? '';

  const componentEntries = useMemo(() => Object.entries(components ?? {}), [components]);

  const SectionComponent = useMemo<React.ReactNode>(() => {
    return (
      {
        datetime: <DateTimeSection />,
        hash_params: <HashParamsSection />,
        inputs: <InputsSection />,
        layout: <LayoutSection />,
        list_inputs: <ListInputsSection />,
        list: <ListSection />,
        path_params: <PathParamsSection />,
        search_params: <SearchParamsSection />
      }[tab] ?? null
    );
  }, [tab]);

  const handleLeftNavClick = useCallback<PageNavigationItemProp['onPageNavigation']>(
    (event, props) => {
      rootRef.current?.scrollTo({ top: 0, behavior: 'instant' });
      void navigate(`${location.pathname}?tab=${props.id}`);
    },
    [rootRef, navigate, location.pathname]
  );

  return (
    <PageLayout
      rootRef={rootRef}
      headerRef={headerRef}
      header={<PageHeader primary="Library" secondary={selectedName} />}
      leftNav={
        <PageNavigation
          subheader="Components"
          variant="left"
          options={componentEntries.map(([key, v]) => ({ id: key, primary: v.name }))}
          renderItem={(item, _i, NavItem) => (
            <NavItem
              key={String(item.id)}
              id={item.id}
              primary={item.primary}
              active={item.id === tab}
              primaryProps={{ textTransform: 'capitalize' }}
              onPageNavigation={handleLeftNavClick}
            />
          )}
        />
      }
      rightNav={
        <Anchors>
          {sections => (
            <PageNavigation
              subheader="CONTENT"
              variant="right"
              options={sections.map(s => ({ id: s.id, primary: s.label, subheader: s.subheader }))}
              renderItem={(item, _i, NavItem) => (
                <ActiveAnchor key={String(item.id)} activeID={item.id}>
                  {isActive => (
                    <NavItem
                      primary={item.primary}
                      active={isActive}
                      onPageNavigation={e => scrollTo(e, item.id)}
                      {...item}
                    />
                  )}
                </ActiveAnchor>
              )}
            />
          )}
        </Anchors>
      }
    >
      {SectionComponent}
    </PageLayout>
  );
});

LibraryPageContentInner.displayName = 'LibraryPageContentInner';

export const DevelopmentLibraryContent = memo(() => {
  const form = useForm();
  const location = useLocation();
  const { user: currentUser, configuration } = useALContext();

  useEffect(() => {
    const url = new SimpleSearchQuery(location.search);
    form.setFieldValue('state.tab', url.get('tab') as LibraryFormStore['state']['tab']);
  }, [form, location.search]);

  if (!currentUser.is_admin || !['development', 'staging'].includes(configuration.system.type)) {
    return <Navigate to="/forbidden" replace />;
  }

  return (
    <form.Subscribe
      selector={s => ({
        tab: s.values.state.tab,
        components: s.values.components
      })}
    >
      {props => <LibraryPageContentInner {...props} />}
    </form.Subscribe>
  );
});

DevelopmentLibraryContent.displayName = 'DevelopmentLibraryContent';

export const DevelopmentLibraryPage = memo(() => (
  <TableOfContentLayout>
    <FormProvider>
      <DevelopmentLibraryContent />
    </FormProvider>
  </TableOfContentLayout>
));

DevelopmentLibraryPage.displayName = 'DevelopmentLibraryPage';

export const DevelopmentLibraryRoute = createAppRoute({
  component: DevelopmentLibraryPage,

  path: '/development/library',
  search: s => ({
    tab: s.enum(null, LIBRARY_TAB_VALUES)
  }),

  ancestor: '/development',
  shortname: () => ['app_route.development_library.shortname', { ns: 'developmentAPI' }],
  fullname: () => ['app_route.development_library.fullname', { ns: 'developmentAPI' }],
  shorticon: () => <LibraryBooksIcon />,
  fullicon: () => <LibraryBooksIcon />,

  forbidden: (_location, config) =>
    !config.user.is_admin || !['development', 'staging'].includes(config.configuration.system.type)
});
