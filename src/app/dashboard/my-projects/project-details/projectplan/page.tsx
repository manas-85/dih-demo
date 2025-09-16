'use client';

import { Card, Stack, Typography, Skeleton, Link, Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { UiContextType } from 'src/contexts/ui';
import { useMounted } from 'src/hooks/use-mounted';
import { useUI } from 'src/hooks/use-ui';
import NavInfo from 'src/sections/dashboard/my-projects/nav-info';
import { paths } from 'src/paths';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { RouterLink } from 'src/components/router-link';
import FavIcon from 'src/custom-components/topnav-fav-icon/fav-icon-project';
import { Scrollbar } from 'src/components/scrollbar';
import { tasks, dependencies } from './data';
import 'devextreme/dist/css/dx.light.css';
import 'devexpress-gantt/dist/dx-gantt.min.css';
import {
  Gantt,
  Tasks,
  Dependencies,
  Toolbar,
  Item,
  HeaderFilter,
  Column,
} from 'devextreme-react/gantt';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import 'jspdf-autotable';
import { exportGantt as exportGanttToPdf } from 'devextreme/pdf_exporter';

export interface GanttTask {
  id: number;
  parentId: number;
  title: string;
  start: Date;
  end: Date;
  start_date_actual?: Date;
  end_date_actual?: Date;
  progress: number;
}

const Page = () => {
  const isMounted = useMounted();
  const loading = useLoadingDelay(1000);
  const { setComponent } = useUI<UiContextType>();
  const ganttContainerRef = React.useRef<HTMLDivElement>(null);
  //const ganttRef = React.createRef();
  //const ganttRef = React.useRef<any>(null);

  const ganttRef = React.useRef<Gantt>(null);
  console.log('ganttContainerRef', ganttContainerRef.current);

  const exportButtonClick = () => {
    const ganttInstance = ganttRef.current?.instance;
    console.log('ganttInstance', ganttInstance);
    if (ganttInstance) {
      exportGanttToPdf({
        component: ganttInstance,
        createDocumentMethod: (args: any) => new jsPDF(args),
        format: 'auto',
        exportMode: 'all',
        dateRange: 'all',
        landscape: true,
      })
        .then((doc: any) => {
          doc.save('5G Deployment Chart.pdf');
        })
        .catch((error: any) => {
          console.error('Error exporting Gantt chart to PDF:', error);
        });
    } else {
      console.error('Gantt instance is not available or does not support exportToPdf.');
    }
  };

  const handleFullScreen = () => {
    if (ganttContainerRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else {
        const requestFullscreen = ganttContainerRef.current.requestFullscreen;
        if (requestFullscreen) {
          requestFullscreen.call(ganttContainerRef.current);
        }
      }
    }
  };

  useEffect(() => {
    if (isMounted()) {
      setComponent(
        <NavInfo
          title={
            <>
              <Stack
                direction="row"
                gap={1}
              >
                <Breadcrumbs
                  maxItems={2}
                  separator={<NavigateNextIcon fontSize="small" />}
                >
                  <Link
                    color="text.primary"
                    component={RouterLink}
                    href={paths.dashboard.myprojects.index}
                    variant="h2"
                  >
                    Projects
                  </Link>
                  <Link
                    color="text.primary"
                    variant="h2"
                    sx={{
                      textDecoration: 'none !important',
                      fontWeight: 'bold',
                    }}
                  >
                    5G RAN Deployment
                  </Link>
                </Breadcrumbs>
                <FavIcon />
              </Stack>
            </>
          }
          showProjectInfo={false}
        />
      );
    }
  }, [isMounted, setComponent]);

  return (
    <>
      <Card sx={{ borderRadius: 0 }}>
        {loading ? (
          <Skeleton
            animation="wave"
            variant="rounded"
            width={'100%'}
            height={600}
          />
        ) : (
          <>
            <Box
              ref={ganttContainerRef}
              sx={{ height: 'calc(100vh - 140px)', position: 'relative' }}
            >
              <Gantt
                ref={ganttRef}
                taskListWidth={600}
                scaleType="weeks"
                height="100%"
              >
                <Tasks dataSource={tasks} />
                <Dependencies dataSource={dependencies} />

                <Toolbar>
                  <Item name="separator" />
                  <Item name="collapseAll" />
                  <Item name="expandAll" />
                  <Item name="separator" />
                  <Item name="zoomIn" />
                  <Item name="zoomOut" />
                  <Item name="separator" />
                  <Item
                    widget="dxButton"
                    // /options={exportButtonOptions}
                    options={{
                      icon: 'exportpdf',
                      onClick: exportButtonClick,
                      hint: 'Export to PDF',
                    }}
                  />
                  <Item name="separator" />
                  <Item
                    widget="dxButton"
                    options={{
                      icon: 'fullscreen',
                      onClick: handleFullScreen,
                      hint: 'Toggle Fullscreen', // Tooltip text
                    }}
                  />
                </Toolbar>
                <Column
                  dataField="title"
                  caption="Subject"
                  width={300}
                ></Column>
                <Column
                  dataField="start"
                  caption="Start Date"
                ></Column>
                <Column
                  dataField="end"
                  caption="End Date"
                ></Column>
                <Column
                  dataField="start_date_actual"
                  caption="Start Date Actual"
                ></Column>
                <Column
                  dataField="end_date_actual"
                  caption="End Date Actual"
                ></Column>
                <HeaderFilter visible />
                {/* <Validation autoUpdateParentTasks />
                <Editing enabled /> */}
              </Gantt>
            </Box>
          </>
        )}
      </Card>
    </>
  );
};

export default Page;
