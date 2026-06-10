import React, { useEffect, useMemo } from 'react';
import type { FC } from 'react';
import { useState } from 'react';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import { paperClasses } from '@mui/material/Paper';
import Grid from '@mui/material/Unstable_Grid2';
import Stack, { stackClasses } from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MuiAccordion, { AccordionProps } from '@mui/material/Accordion';
import MuiAccordionSummary, { AccordionSummaryProps } from '@mui/material/AccordionSummary';
import MuiAccordionDetails from '@mui/material/AccordionDetails';
import { Box, Checkbox, Chip, Switch, styled } from '@mui/material';
import FormControlLabel from '@mui/material/FormControlLabel';
import AccordianComponent from 'src/custom-components/custom-accordian/AccordianComponent';
import AccordionItem, {
  AccordionItemData,
} from 'src/custom-components/custom-accordian/AccordionItem';
import { Scrollbar } from 'src/components/scrollbar';
import { useLoadingDelay } from 'src/custom-hooks/useLoadingDelay';

interface RolePermissionTableProps {
  handleCancel?: () => void;
  searchQuery: string;
  accordianExpanded: boolean;
  projectExpand: boolean;
  locationExpand: boolean;
  updateAccordianExpanded: (expanded: boolean) => void;
  updateProjectExpand: (expanded: boolean) => void;
  updateLocationExpand: (expanded: boolean) => void;
}

export interface PermissionItem {
  label: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const Accordion = styled((props: AccordionProps) => (
  <MuiAccordion
    disableGutters
    elevation={0}
    square
    {...props}
  />
))(({ theme }) => ({
  overflow: 'hidden',
  border: 0,
  '& .MuiAccordionDetails-root': {
    [`& .${paperClasses.root}`]: {
      //borderBottom: `1px solid ${theme.palette.divider}`,
      margin: '0 16px',
    },
  },
  '&::before': {
    display: 'none',
  },
}));

const AccordionSummary = styled((props: AccordionSummaryProps) => (
  <MuiAccordionSummary {...props} />
))(({ theme }) => ({
  [`& .${stackClasses.root}`]: {
    [theme.breakpoints.down('md')]: {
      width: 140,
      overflowX: 'scroll',
    },
  },
}));

const GenericCheckboxGroup: FC<{
  items: PermissionItem[];
  selectedItems: string[];
  disabled?: boolean;
}> = ({ items, selectedItems, disabled }) => (
  <>
    {items.map((item, index) => (
      <FormControlLabel
        key={index}
        label={item.label}
        control={
          <Checkbox
            checked={selectedItems.includes(item.label)}
            onChange={(event) => {
              item.onChange(event);
            }}
            disabled={disabled}
          />
        }
      />
    ))}
  </>
);

const AccordionDetails = styled(MuiAccordionDetails)(({ theme }) => ({
  padding: theme.spacing(2),
}));

export const RolePermissionTable: FC<RolePermissionTableProps> = (props) => {
  const {
    searchQuery,
    accordianExpanded,
    projectExpand,
    locationExpand,
    updateAccordianExpanded,
    updateProjectExpand,
    updateLocationExpand,
  } = props;
  const loading = useLoadingDelay(1000);
  const [checkedManage, setCheckedManage] = useState([true, false]);
  const [checkedView, setCheckedView] = useState([true, false]);
  const [checkedDocument, setCheckedDocument] = useState([true, false]);
  const [checkedProjectTasks, setCheckedProjectTasks] = useState([true, false]);
  const [checkedProjectMyTasks, setCheckedProjectMyTasks] = useState([true, false]);
  const [checkedProjectConf, setCheckedProjectConf] = useState([true, false]);
  const [checkedWorkOrder, setCheckedWorkOrder] = useState([true, false]);
  const [selectedManageItems, setSelectedManageItems] = useState<string[]>([]);
  const [selectedViewItems, setSelectedViewItems] = useState<string[]>([]);
  const [selectedDocumentItems, setSelectedDocumentItems] = useState<string[]>([]);
  const [selectedProjectTasksItems, setSelectedProjectTasksItems] = useState<string[]>([]);
  const [selectedProjectMyTasksItems, setSelectedProjectMyTasksItems] = useState<string[]>([]);
  const [selectedProjectConfItems, setSelectedProjectConfItems] = useState<string[]>([]);
  const [projectToggle, setProjectToggle] = useState(true);
  const [locationToggle, setLocationToggle] = useState(false);
  const projectOrder: number = projectToggle && !locationToggle ? 0 : 1;
  const locationOrder: number = !projectToggle && locationToggle ? 0 : 1;

  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery);
  const [filteredManage, setFilteredManage] = useState<PermissionItem[]>([]);
  const [filteredViews, setFilteredViews] = useState<PermissionItem[]>([]);
  const [filteredDocument, setFilteredDocument] = useState<PermissionItem[]>([]);
  const [filteredProjectTasks, setFilteredProjectTasks] = useState<PermissionItem[]>([]);
  const [filteredProjectMyTasks, setFilteredProjectMyTasks] = useState<PermissionItem[]>([]);
  const [filteredProjectConf, setFilteredProjectConf] = useState<PermissionItem[]>([]);
  const [manageAccordionExpanded, setManageAccordionExpanded] = useState(false);
  const [viewAccordionExpanded, setViewAccordionExpanded] = useState(false);
  const [documentAccordionExpanded, setDocumentAccordionExpanded] = useState(false);
  const [projectTaskAccordionExpanded, setProjectTaskAccordionExpanded] = useState(false);
  const [projectMyTaskAccordionExpanded, setProjectMyTaskAccordionExpanded] = useState(false);
  const [projectConfAccordionExpanded, setProjectConfAccordionExpanded] = useState(false);

  const [filteredLocManage, setFilteredLocManage] = useState<PermissionItem[]>([]);
  const [filteredLocViews, setFilteredLocViews] = useState<PermissionItem[]>([]);
  const [filteredLocConf, setFilteredLocConf] = useState<PermissionItem[]>([]);
  const [locManageAccordionExpanded, setLocManageAccordionExpanded] = useState(false);
  const [locViewAccordionExpanded, setLocViewAccordionExpanded] = useState(false);
  const [locConfAccordionExpanded, setLocConfAccordionExpanded] = useState(false);
  const [localAccordianExpanded, setLocalAccordianExpanded] = useState(accordianExpanded);
  const [projectsExpanded, setProjectsExpanded] = useState(projectExpand);
  const [locationsExpanded, setLocationsExpanded] = useState(locationExpand);

  const [projectFilteredItems, setProjectFilteredItems] = useState<PermissionItem[]>([]);
  const [locationFilteredItems, setLocationFilteredItems] = useState<PermissionItem[]>([]);
  // Add your other state and logic here...

  const handleSearch = () => {
    const lowercaseQuery = localSearchQuery.toLowerCase();
    if (lowercaseQuery.trim() === '') {
      setFilteredManage([]);
      setFilteredViews([]);
      setFilteredDocument([]);
      setFilteredProjectTasks([]);
      setFilteredProjectMyTasks([]);
      setFilteredProjectConf([]);
      setManageAccordionExpanded(false);
      setViewAccordionExpanded(false);
      setDocumentAccordionExpanded(false);
      setProjectTaskAccordionExpanded(false);
      setProjectMyTaskAccordionExpanded(false);
      setProjectConfAccordionExpanded(false);

      setFilteredLocManage([]);
      setFilteredLocViews([]);
      setFilteredLocConf([]);
      setLocManageAccordionExpanded(false);
      setLocViewAccordionExpanded(false);
      setLocConfAccordionExpanded(false);
      return;
    }
    // Filter manage items
    const filteredManageItems = manage.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredManage(filteredManageItems);
    // Update the state to control the Accordion expansion
    setManageAccordionExpanded(filteredManageItems.length > 0);

    // Filter views items
    const filteredViewsItems = views.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredViews(filteredViewsItems);
    setViewAccordionExpanded(filteredViewsItems.length > 0);

    const filteredDocumentItems = document.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredDocument(filteredDocumentItems);
    setDocumentAccordionExpanded(filteredDocumentItems.length > 0);

    const filteredProjectTaskItems = projectTasks.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredProjectTasks(filteredProjectTaskItems);
    setProjectTaskAccordionExpanded(filteredProjectTaskItems.length > 0);

    const filteredProjectMyTaskItems = projectMyTasks.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredProjectMyTasks(filteredProjectMyTaskItems);
    setProjectMyTaskAccordionExpanded(filteredProjectMyTaskItems.length > 0);

    const filteredProjectConfItems = projectConf.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredProjectConf(filteredProjectConfItems);
    setProjectConfAccordionExpanded(filteredProjectConfItems.length > 0);

    // Filter Location manage items
    const filteredLocManageItems = locManage.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredLocManage(filteredLocManageItems);
    // Update the state to control the Accordion expansion
    setLocManageAccordionExpanded(filteredLocManageItems.length > 0);

    // Filter Location View items
    const filteredLocViewsItems = locViews.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredLocViews(filteredLocViewsItems);
    // Update the state to control the Accordion expansion
    setLocViewAccordionExpanded(filteredLocViewsItems.length > 0);

    // Filter Location View items
    const filteredLocConfItems = locConf.filter((item) =>
      item.label.toLowerCase().includes(lowercaseQuery)
    );
    setFilteredLocConf(filteredLocConfItems);
    // Update the state to control the Accordion expansion
    setLocConfAccordionExpanded(filteredLocConfItems.length > 0);
  };

  //Location Filtered Itmes Set
  useEffect(() => {
    setLocationFilteredItems([]);

    setLocationFilteredItems([...filteredLocManage]);
    setLocationFilteredItems([...filteredLocViews]);
    setLocationFilteredItems([...filteredLocConf]);
  }, [localSearchQuery, filteredLocManage, filteredLocViews, filteredLocConf]);

  // Project Filtered Items Set
  useEffect(() => {
    setProjectFilteredItems([]);

    setProjectFilteredItems([...filteredManage]);
    setProjectFilteredItems([...filteredViews]);
    setProjectFilteredItems([...filteredDocument]);
    setProjectFilteredItems([...filteredProjectTasks]);
    setProjectFilteredItems([...filteredProjectMyTasks]);
    setProjectFilteredItems([...filteredProjectConf]);
  }, [
    localSearchQuery,
    filteredManage,
    filteredViews,
    filteredDocument,
    filteredProjectTasks,
    filteredProjectMyTasks,
    filteredProjectConf,
  ]);
  const handleToggleChange = (event: any) => {
    const { name, checked } = event.target;
    if (name === 'projectToggle') {
      setProjectToggle(checked);
    } else if (name === 'locationToggle') {
      setLocationToggle(checked);
    }
  };
  useEffect(() => {
    console.log('Search Query:', localSearchQuery);
    handleSearch();
  }, [localSearchQuery]);

  useEffect(() => {
    setLocalSearchQuery(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    console.log('selectedManageItems', selectedManageItems);
  }, [selectedManageItems]);

  useEffect(() => {
    setLocalAccordianExpanded(accordianExpanded);
  }, [accordianExpanded]);

  useEffect(() => {
    setProjectsExpanded(projectExpand);
  }, [projectExpand]);

  useEffect(() => {
    setLocationsExpanded(locationExpand);
  }, [locationExpand]);

  useEffect(() => {
    console.log('accordian expand 1', accordianExpanded);
  }, [accordianExpanded]);

  useEffect(() => {
    // Check if both are expanded
    const bothExpanded = projectsExpanded && locationsExpanded;

    // Update the parent and local state based on the conditions
    updateAccordianExpanded(bothExpanded);
    updateProjectExpand(projectsExpanded);
    updateLocationExpand(locationsExpanded);
  }, [projectsExpanded, locationsExpanded]);

  const handleManageCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;
      setCheckedManage((prev) => {
        const updatedChecked = [...prev];

        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleViewCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedView((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleDocumentCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;
  
      setCheckedDocument((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });
  
      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];
  
        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }
  
        return updatedSelectedItems;
      });
      handleViewCheckboxChange(4, event, views, setSelectedViewItems);
    },
    [handleViewCheckboxChange]
  );

  const handleProjectTasksCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedProjectTasks((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleProjectMyTasksCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedProjectMyTasks((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleProjectConfCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedProjectConf((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleWorkOrderCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedWorkOrder((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleAllManageCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleManageCheckboxChange(0, event, manage, setSelectedManageItems);
    handleManageCheckboxChange(1, event, manage, setSelectedManageItems);
    handleManageCheckboxChange(2, event, manage, setSelectedManageItems);
  };

  const handleAllViewCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleViewCheckboxChange(0, event, views, setSelectedViewItems);
    handleViewCheckboxChange(1, event, views, setSelectedViewItems);
    handleViewCheckboxChange(2, event, views, setSelectedViewItems);
    handleViewCheckboxChange(3, event, views, setSelectedViewItems);
    handleViewCheckboxChange(4, event, views, setSelectedViewItems);
    handleViewCheckboxChange(5, event, views, setSelectedViewItems);
    handleViewCheckboxChange(6, event, views, setSelectedViewItems);
  };

  const handleAllDocumentCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleViewCheckboxChange(4, event, views, setSelectedViewItems);
    handleDocumentCheckboxChange(0, event, document, setSelectedDocumentItems);
    handleDocumentCheckboxChange(1, event, document, setSelectedDocumentItems);
    handleDocumentCheckboxChange(2, event, document, setSelectedDocumentItems);
    handleDocumentCheckboxChange(3, event, document, setSelectedDocumentItems);
  };

  const handleAllProjectTasksCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleProjectTasksCheckboxChange(0, event, projectTasks, setSelectedProjectTasksItems);
    handleProjectTasksCheckboxChange(1, event, projectTasks, setSelectedProjectTasksItems);
    handleProjectTasksCheckboxChange(2, event, projectTasks, setSelectedProjectTasksItems);
  };

  const handleAllProjectMyTasksCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleProjectMyTasksCheckboxChange(0, event, projectMyTasks, setSelectedProjectMyTasksItems);
    handleProjectMyTasksCheckboxChange(1, event, projectMyTasks, setSelectedProjectMyTasksItems);
    handleProjectMyTasksCheckboxChange(2, event, projectMyTasks, setSelectedProjectMyTasksItems);
    handleProjectMyTasksCheckboxChange(3, event, projectMyTasks, setSelectedProjectMyTasksItems);
    handleProjectMyTasksCheckboxChange(4, event, projectMyTasks, setSelectedProjectMyTasksItems);
    handleProjectMyTasksCheckboxChange(5, event, projectMyTasks, setSelectedProjectMyTasksItems);
  };

  const handleAllWorkOrderCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleWorkOrderCheckboxChange(0, event, [], () => {});
  };

  const handleAllProjectConfCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleProjectConfCheckboxChange(0, event, projectConf, setSelectedProjectConfItems);
  };

  const handleAllCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleAllViewCheckboxChange(event);
    handleAllDocumentCheckboxChange(event);
    handleAllManageCheckboxChange(event);
    handleAllProjectTasksCheckboxChange(event);
    handleAllProjectMyTasksCheckboxChange(event);
    handleAllProjectConfCheckboxChange(event);
    handleAllWorkOrderCheckboxChange(event);
  };

  const [projectManageLabels, setProjectManageLabels] = useState<string[]>([
    'Project - Create',
    'Project - Edit',
    'Project - Archive/Unarchive',
  ]);
  const manage: PermissionItem[] = useMemo(
    () =>
      projectManageLabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleManageCheckboxChange(index, event, manage, setSelectedManageItems),
      })),
    [handleManageCheckboxChange, setSelectedManageItems, projectManageLabels]
  );

  const [projectViewsLabels, setProjectViewsLabels] = useState<string[]>([
    'Summary',
    'Tracker',
    'Locations',
    'Work Order',
    'Documents',
    'Task Summary',
    'Activity',
  ]);
  const views: PermissionItem[] = useMemo(
    () =>
      projectViewsLabels.map((label, index) => ({
        label: label,
        onChange: (event) => handleViewCheckboxChange(index, event, views, setSelectedViewItems),
      })),
    [handleViewCheckboxChange, setSelectedViewItems, projectViewsLabels]
  );

  const [projectDocumentlabels, setProjectDocumentlabels] = useState<string[]>([
    'Projects - My Documents',
    'Projects - All Documents',
    'Projects Plan - My Documents',
    'Projects Plan - All Documents',
  ]);
  const document: PermissionItem[] = useMemo(
    () =>
      projectDocumentlabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleDocumentCheckboxChange(index, event, document, setSelectedDocumentItems),
      })),
    [handleDocumentCheckboxChange, setSelectedDocumentItems, projectDocumentlabels]
  );

  const [projectTasksLabels, setProjectTasksLabels] = useState<string[]>([
    'Task Assignment',
    'My Task',
    'All Tasks',
  ]);
  const projectTasks: PermissionItem[] = useMemo(
    () =>
      projectTasksLabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleProjectTasksCheckboxChange(
            index,
            event,
            projectTasks,
            setSelectedProjectTasksItems
          ),
      })),
    [handleProjectTasksCheckboxChange, setSelectedProjectTasksItems, projectTasksLabels]
  );

  const [projectMyTasksLabels, setProjectMyTasksLabels] = useState<string[]>([
    'Check Dependency',
    'Data Cloning',
    'Project Plan Export',
    'System-generated Task Completion Date',
    'Mark Incomplete',
    'Reopen',
  ]);
  const projectMyTasks: PermissionItem[] = useMemo(
    () =>
      projectMyTasksLabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleProjectMyTasksCheckboxChange(
            index,
            event,
            projectMyTasks,
            setSelectedProjectMyTasksItems
          ),
      })),
    [handleProjectMyTasksCheckboxChange, setSelectedProjectMyTasksItems, projectMyTasksLabels]
  );

  const projectConf: PermissionItem[] = useMemo(
    () => [
      {
        label: 'Project Plan Builder',
        onChange: (event) =>
          handleProjectConfCheckboxChange(0, event, projectConf, setSelectedProjectConfItems),
      },
    ],
    [handleProjectConfCheckboxChange, setSelectedProjectConfItems]
  );

  // Locations
  const [checkedLocManage, setCheckedLocManage] = useState([true, false]);
  const [selectedLocManageItems, setSelectedLocManageItems] = useState<string[]>([]);
  const [checkedLocViews, setCheckedLocViews] = useState([true, false]);
  const [selectedLocViewsItems, setSelectedLocViewsItems] = useState<string[]>([]);
  const [checkedLocConf, setCheckedLocConf] = useState([true, false]);
  const [selectedLocConfItems, setSelectedLocConfItems] = useState<string[]>([]);

  const handleLocManageCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedLocManage((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleLocViewsCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedLocViews((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleLocConfCheckboxChange = React.useCallback(
    (
      index: number,
      event: React.ChangeEvent<HTMLInputElement>,
      items: PermissionItem[],
      setSelectedItems: React.Dispatch<React.SetStateAction<string[]>>
    ) => {
      const isChecked = event.target.checked;

      setCheckedLocConf((prev) => {
        const updatedChecked = [...prev];
        if (index === items.length) {
          return updatedChecked.map(() => isChecked);
        }
        updatedChecked[index] = isChecked;
        return updatedChecked;
      });

      setSelectedItems((prev) => {
        const updatedSelectedItems = [...prev];

        if (isChecked) {
          if (index === items.length) {
            items.forEach((item) => {
              if (!updatedSelectedItems.includes(item.label)) {
                updatedSelectedItems.push(item.label);
              }
            });
          } else {
            if (!updatedSelectedItems.includes(items[index].label)) {
              updatedSelectedItems.push(items[index].label);
            }
          }
        } else {
          const selectedIndex = updatedSelectedItems.indexOf(items[index].label);
          if (selectedIndex !== -1) {
            updatedSelectedItems.splice(selectedIndex, 1);
          }
        }

        return updatedSelectedItems;
      });
    },
    []
  );

  const handleAllLocManageCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleLocManageCheckboxChange(0, event, locManage, setSelectedLocManageItems);
    handleLocManageCheckboxChange(1, event, locManage, setSelectedLocManageItems);
    handleLocManageCheckboxChange(2, event, locManage, setSelectedLocManageItems);
    handleLocManageCheckboxChange(3, event, locManage, setSelectedLocManageItems);
    handleLocManageCheckboxChange(4, event, locManage, setSelectedLocManageItems);
    handleLocManageCheckboxChange(5, event, locManage, setSelectedLocManageItems);
  };

  const handleAllLocViewsCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleLocViewsCheckboxChange(0, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(1, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(2, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(3, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(4, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(5, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(6, event, locViews, setSelectedLocViewsItems);
    handleLocViewsCheckboxChange(7, event, locViews, setSelectedLocViewsItems);
  };

  const handleAllLocConfCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleLocConfCheckboxChange(0, event, locConf, setSelectedLocConfItems);
  };

  const handleAllLocCheckboxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    handleAllLocManageCheckboxChange(event);
    handleAllLocViewsCheckboxChange(event);
    handleAllLocConfCheckboxChange(event);
  };

  const [locManageLabels, setLocManageLabels] = useState<string[]>([
    'Locations - View',
    'Locations - Create',
    'Locations - Edit',
    'Locations - Delete',
    'Locations - Export ',
    'Locations - Bulk Creation',
  ]);
  const locManage: PermissionItem[] = useMemo(
    () =>
      locManageLabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleLocManageCheckboxChange(index, event, locManage, setSelectedLocManageItems),
      })),
    [handleLocManageCheckboxChange, setSelectedLocManageItems, locManageLabels]
  );

  const [locViewsLabels, setLocViewsLabels] = useState<string[]>([
    'Summary',
    'Projects',
    'Tasks',
    'Work Orders',
    'Assets',
    'Media',
    'Documents',
    'Activity',
  ]);
  const locViews: PermissionItem[] = useMemo(
    () =>
      locViewsLabels.map((label, index) => ({
        label: label,
        onChange: (event) =>
          handleLocViewsCheckboxChange(index, event, locViews, setSelectedLocViewsItems),
      })),
    [handleLocViewsCheckboxChange, setSelectedLocViewsItems, locViewsLabels]
  );

  const locConf: PermissionItem[] = useMemo(
    () => [
      {
        label: 'Location Template Builder',
        onChange: (event) =>
          handleLocConfCheckboxChange(0, event, locConf, setSelectedLocConfItems),
      },
    ],
    [handleLocConfCheckboxChange, setSelectedLocConfItems]
  );

  // Function to Sum length
  function sumLengths(...arrays: any[]) {
    return arrays.reduce((total, arr) => total + arr.length, 0);
  }
  // For Project SelectedItems
  const totalProjectSelectedItems = sumLengths(
    selectedManageItems,
    selectedViewItems,
    selectedDocumentItems,
    selectedProjectTasksItems,
    selectedProjectMyTasksItems,
    selectedProjectConfItems
  );

  // For Project Permissions
  const totalProjectPermissions = sumLengths(
    manage,
    views,
    document,
    projectTasks,
    projectMyTasks,
    projectConf
  );

  // For Location SelectedItems
  const totalLocSelectedItems = sumLengths(
    selectedLocManageItems,
    selectedLocViewsItems,
    selectedLocConfItems
  );

  // For Location Permissions
  const totalLocPermissions = sumLengths(locManage, locViews, locConf);

  // Function to calculate checked and indeterminate properties for Project Accordian Component
  const calculateProjectCheckboxState = (checkboxArray: boolean[]) => {
    const allChecked = checkboxArray.every((item) => item);
    const someChecked = checkboxArray.some((item) => item);
    return {
      projectChecked: allChecked,
      projectIndeterminate: !allChecked && someChecked,
    };
  };
  // Function to calculate checked and indeterminate properties for Location Accordian Component
  const calculateLocCheckboxState = (checkboxArray: boolean[]) => {
    const allChecked = checkboxArray.every((item) => item);
    const someChecked = checkboxArray.some((item) => item);
    return {
      locChecked: allChecked,
      locIndeterminate: !allChecked && someChecked,
    };
  };
  // For Project Accordian
  const { projectChecked, projectIndeterminate } = calculateProjectCheckboxState([
    ...checkedManage,
    ...checkedView,
    ...checkedDocument,
    ...checkedProjectTasks,
    ...checkedProjectMyTasks,
    ...checkedWorkOrder,
  ]);

  // For Location Accordian
  const { locChecked, locIndeterminate } = calculateLocCheckboxState([
    ...checkedLocManage,
    ...checkedLocViews,
  ]);

  //Funtion for Accordian Item Creation
  const createAccordionItem: any = (
    title: string,
    expanded: boolean,
    onChange: () => void,
    onAllChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
    checked: boolean,
    indeterminate: boolean,
    selectedItemsData: string[],
    childArrayss: PermissionItem[],
    expandIcon?: React.ReactNode
  ) => ({
    title,
    expanded,
    onChange,
    onAllChange,
    checked,
    indeterminate,
    selectedItemsData,
    childArrayss,
    expandIcon,
  });
  // Project AccordionItems
  const [projectAccordionItems, setProjectAccordionItems] = useState<AccordionItemData[]>([]);
  useEffect(() => {
    const accordionItems = [
      createAccordionItem(
        'MANAGE',
        manageAccordionExpanded,
        () => setManageAccordionExpanded((prevState) => !prevState),
        handleAllManageCheckboxChange,
        checkedManage.every((item) => item),
        checkedManage.some((item) => item !== checkedManage[0]),
        selectedManageItems,
        manage,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'VIEWS',
        viewAccordionExpanded,
        () => setViewAccordionExpanded((prevState) => !prevState),
        handleAllViewCheckboxChange,
        checkedView.every((item) => item),
        checkedView.some((item) => item !== checkedView[0]),
        selectedViewItems,
        views,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'DOCUMENTS',
        documentAccordionExpanded,
        () => setDocumentAccordionExpanded((prevState) => !prevState),
        handleAllDocumentCheckboxChange,
        checkedDocument.every((item) => item),
        checkedDocument.some((item) => item !== checkedDocument[0]),
        selectedDocumentItems,
        document,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'TASK',
        projectTaskAccordionExpanded,
        () => setProjectTaskAccordionExpanded((prevState) => !prevState),
        handleAllProjectTasksCheckboxChange,
        checkedProjectTasks.every((item) => item),
        checkedProjectTasks.some((item) => item !== checkedProjectTasks[0]),
        selectedProjectTasksItems,
        projectTasks,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'MY TASKS',
        projectMyTaskAccordionExpanded,
        () => setProjectMyTaskAccordionExpanded((prevState) => !prevState),
        handleAllProjectMyTasksCheckboxChange,
        checkedProjectMyTasks.every((item) => item),
        checkedProjectMyTasks.some((item) => item !== checkedProjectMyTasks[0]),
        selectedProjectMyTasksItems,
        projectMyTasks,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'WORK ORDER',
        false,
        () => {},
        handleAllWorkOrderCheckboxChange,
        checkedWorkOrder.every((item) => item),
        false,
        [],
        [],
        null
      ),
      createAccordionItem(
        'CONFIGURE',
        projectConfAccordionExpanded,
        () => setProjectConfAccordionExpanded((prevState) => !prevState),
        handleAllProjectConfCheckboxChange,
        checkedProjectConf.every((item) => item),
        checkedProjectConf.some((item) => item !== checkedProjectConf[0]),
        selectedProjectConfItems,
        projectConf,
        <ExpandMoreIcon />
      ),
    ];
    setProjectAccordionItems(accordionItems);
  }, [
    manageAccordionExpanded,
    viewAccordionExpanded,
    documentAccordionExpanded,
    projectTaskAccordionExpanded,
    projectMyTaskAccordionExpanded,
    projectConfAccordionExpanded,
    selectedManageItems,
    selectedViewItems,
    selectedDocumentItems,
    selectedProjectTasksItems,
    selectedProjectMyTasksItems,
    selectedProjectConfItems,
    checkedWorkOrder,
    checkedManage,
    checkedView,
    checkedDocument,
    checkedProjectTasks,
    checkedProjectMyTasks,
    checkedProjectConf,
  ]);
  // Location AccordionItems
  const [locationAccordionItems, setLocationAccordionItems] = useState<AccordionItemData[]>([]);
  useEffect(() => {
    const accordionItems = [
      createAccordionItem(
        'MANAGE',
        locManageAccordionExpanded,
        () => setLocManageAccordionExpanded((prevState) => !prevState),
        handleAllLocManageCheckboxChange,
        checkedLocManage.every((item) => item),
        checkedLocManage.some((item) => item !== checkedLocManage[0]),
        selectedLocManageItems,
        locManage,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'VIEWS',
        locViewAccordionExpanded,
        () => setLocViewAccordionExpanded((prevState) => !prevState),
        handleAllLocViewsCheckboxChange,
        checkedLocViews.every((item) => item),
        checkedLocViews.some((item) => item !== checkedLocViews[0]),
        selectedLocViewsItems,
        locViews,
        <ExpandMoreIcon />
      ),
      createAccordionItem(
        'CONFIGURE',
        locConfAccordionExpanded,
        () => setLocConfAccordionExpanded((prevState) => !prevState),
        handleAllLocConfCheckboxChange,
        checkedLocConf.every((item) => item),
        checkedLocConf.some((item) => item !== checkedLocConf[0]),
        selectedLocConfItems,
        locConf,
        <ExpandMoreIcon />
      ),
    ];
    setLocationAccordionItems(accordionItems);
  }, [
    selectedLocManageItems,
    selectedLocViewsItems,
    selectedLocConfItems,
    locManageAccordionExpanded,
    locViewAccordionExpanded,
    locConfAccordionExpanded,
    checkedLocManage,
    checkedLocViews,
    checkedLocConf,
  ]);
  // Project AccordionItem Content
  const projectAccordianItemContent = (
    <>
      {projectAccordionItems.map((accordionItem, index) => (
        <AccordionItem
          key={index}
          index={index}
          accordionItem={accordionItem}
          toggleChecked={projectToggle}
          filteredItems={projectFilteredItems}
        />
      ))}
    </>
  );
  // Location AccordionItem Content
  const locationAccordianItemContent = (
    <>
      {locationAccordionItems.map((accordionItem, index) => (
        <AccordionItem
          key={index}
          index={index}
          accordionItem={accordionItem}
          toggleChecked={locationToggle}
          filteredItems={locationFilteredItems}
        />
      ))}
    </>
  );

  return (
    <>
      <Grid
        container
        spacing={4}
        sx={{ mt: 0 }}
      >
        <Grid
          xs={12}
          lg={12}
          xl={11}
          sx={{ margin: '0 auto' }}
        >
          <Stack gap={2}>
            {/* Project Accordian Component */}
            <AccordianComponent
              loadingState={loading}
              title="PROJECTS"
              subtitle="Set project permissions"
              switchToggle="projectToggle"
              toggleChecked={projectToggle}
              content={projectAccordianItemContent}
              accordionOrder={projectOrder}
              handleToggleChange={handleToggleChange}
              checked={projectChecked}
              indeterminate={projectIndeterminate}
              handleAllCheckboxChange={handleAllCheckboxChange}
              totalPermissions={totalProjectPermissions}
              totalSelectedItems={totalProjectSelectedItems}
              isExpanded={projectsExpanded}
              expandOnChange={() => setProjectsExpanded((prev) => !prev)}
            />
            {/* Location Accordian Component */}
            <AccordianComponent
              loadingState={loading}
              title="LOCATIONS"
              subtitle="Set location permissions"
              switchToggle="locationToggle"
              toggleChecked={locationToggle}
              content={locationAccordianItemContent}
              accordionOrder={locationOrder}
              handleToggleChange={handleToggleChange}
              checked={locChecked}
              indeterminate={locIndeterminate}
              handleAllCheckboxChange={handleAllLocCheckboxChange}
              totalPermissions={totalLocPermissions}
              totalSelectedItems={totalLocSelectedItems}
              isExpanded={locationsExpanded}
              expandOnChange={() => setLocationsExpanded((prev) => !prev)}
            />

            {/* <Card sx={{ order: locationOrder }}>
              <Accordion>
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  aria-controls="panel1-content"
                  id="panel1-header"
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    height: '70px',
                    pr: 4,
                  }}
                >
                  <div>
                    <Typography
                      variant="h6"
                      color="text.primary"
                      sx={{ fontSize: '16px !important' }}
                    >
                      LOCATIONS
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.primary"
                    >
                      Set location permissions
                    </Typography>
                  </div>
                  <Switch
                    name="locationToggle"
                    checked={locationToggle}
                    onClick={(event) => {
                      event.stopPropagation(); // Stop event propagation
                      handleToggleChange(event); // Your switch handler function
                    }}
                    sx={{
                      position: 'absolute',
                      right: 50,
                      top: '50%',
                      transform: 'translateY(-50%)',
                      mr: 2,
                    }}
                  />
                </AccordionSummary>
                <AccordionDetails sx={{ padding: '0px 0px 16px 0px' }}>
                  <Stack>
                    <Stack
                      sx={{
                        backgroundColor: 'rgba(99, 102, 241, .125)',
                        padding: '0 32px',
                      }}
                    >
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={
                              checkedLocManage[0] &&
                              checkedLocManage[1] &&
                              checkedLocManage[2] &&
                              checkedLocManage[3] &&
                              checkedLocManage[4] &&
                              checkedLocManage[5] &&
                              checkedLocViews[0] &&
                              checkedLocViews[1] &&
                              checkedLocViews[2] &&
                              checkedLocViews[3] &&
                              checkedLocViews[4] &&
                              checkedLocViews[5] &&
                              checkedLocViews[6] &&
                              checkedLocViews[7] &&
                              checkedLocConf[0]
                            }
                            indeterminate={
                              locationToggle
                                ? (checkedLocManage[0] ||
                                  checkedLocManage[1] ||
                                  checkedLocManage[2] ||
                                  checkedLocManage[3] ||
                                  checkedLocManage[4] ||
                                  checkedLocManage[5] ||
                                  checkedLocViews[0] ||
                                  checkedLocViews[1] ||
                                  checkedLocViews[2] ||
                                  checkedLocViews[3] ||
                                  checkedLocViews[4] ||
                                  checkedLocViews[5] ||
                                  checkedLocViews[6] ||
                                  checkedLocViews[7] ||
                                  checkedLocConf[0]) !==
                                (checkedLocManage[1] &&
                                  checkedLocManage[2] &&
                                  checkedLocManage[3] &&
                                  checkedLocManage[4] &&
                                  checkedLocManage[5] &&
                                  checkedLocViews[1] &&
                                  checkedLocViews[2] &&
                                  checkedLocViews[3] &&
                                  checkedLocViews[4] &&
                                  checkedLocViews[5] &&
                                  checkedLocViews[6] &&
                                  checkedLocViews[7] &&
                                  checkedLocConf[1])
                                : false
                            }
                            onChange={(event) => handleAllLocCheckboxChange(event)}
                            disabled={!locationToggle}
                          />
                        }
                        label={
                          <Typography
                            variant="body1"
                            sx={{ fontWeight: 600 }}
                          >
                            {`${selectedLocManageItems.length +
                              selectedLocViewsItems.length +
                              selectedLocConfItems.length
                              }  of ${locManage.length + locViews.length + locConf.length
                              } PERMISSIONS`}
                          </Typography>
                        }
                      />
                    </Stack>
                    <Scrollbar sx={{ maxHeight: 'calc(100dvh - 400px)' }}>
                      <Accordion>
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          aria-controls="panel1-content"
                          id="panel1-header"
                          sx={{ height: '30px' }}
                        >
                          {(checkedLocManage[0] ||
                            checkedLocManage[1] ||
                            checkedLocManage[2] ||
                            checkedLocManage[3] ||
                            checkedLocManage[4] ||
                            checkedLocManage[5]) && (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={
                                      checkedLocManage[0] &&
                                      checkedLocManage[1] &&
                                      checkedLocManage[2] &&
                                      checkedLocManage[3] &&
                                      checkedLocManage[4] &&
                                      checkedLocManage[5]
                                    }
                                    indeterminate={
                                      locationToggle
                                        ? checkedLocManage[0] !== checkedLocManage[2] ||
                                        checkedLocManage[1] !== checkedLocManage[2]
                                        : false
                                    }
                                    onChange={(event) => handleAllLocManageCheckboxChange(event)}
                                    disabled={!locationToggle}
                                  />
                                }
                                label={
                                  <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    MANAGE
                                  </Typography>
                                }
                              />
                            )}
                          {!(
                            checkedLocManage[0] ||
                            checkedLocManage[1] ||
                            checkedLocManage[2] ||
                            checkedLocManage[3] ||
                            checkedLocManage[4] ||
                            checkedLocManage[5]
                          ) && (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={
                                      checkedLocManage[0] &&
                                      checkedLocManage[1] &&
                                      checkedLocManage[2] &&
                                      checkedLocManage[3] &&
                                      checkedLocManage[4] &&
                                      checkedLocManage[5]
                                    }
                                    indeterminate={
                                      locationToggle
                                        ? checkedLocManage[0] !== checkedLocManage[2] ||
                                        checkedLocManage[1] !== checkedLocManage[2]
                                        : false
                                    }
                                    onChange={(event) => handleAllLocManageCheckboxChange(event)}
                                    disabled={!locationToggle}
                                  />
                                }
                                label={
                                  <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 600, color: 'GrayText' }}
                                  >
                                    MANAGE
                                  </Typography>
                                }
                              />
                            )}
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            {selectedLocManageItems.map((item, index) => (
                              <Chip
                                key={index}
                                label={item}
                                variant="outlined"
                                color="primary"
                                sx={{
                                  backgroundColor: 'primary.light',
                                  width: 'auto',
                                  ml: 1,
                                  height: '24px',
                                  color: 'primary.main',
                                }}
                              />
                            ))}
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: '0px 16px' }}>
                          <Stack gap={0}>
                            <GenericCheckboxGroup
                              items={locManage}
                              selectedItems={selectedLocManageItems}
                              disabled={!locationToggle}
                            />
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                      <Accordion>
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          aria-controls="panel1-content"
                          id="panel1-header"
                          sx={{ height: '30px' }}
                        >
                          {(checkedLocViews[0] ||
                            checkedLocViews[1] ||
                            checkedLocViews[2] ||
                            checkedLocViews[3] ||
                            checkedLocViews[4] ||
                            checkedLocViews[5] ||
                            checkedLocViews[6] ||
                            checkedLocViews[7]) && (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={
                                      checkedLocViews[0] &&
                                      checkedLocViews[1] &&
                                      checkedLocViews[2] &&
                                      checkedLocViews[3] &&
                                      checkedLocViews[4] &&
                                      checkedLocViews[5] &&
                                      checkedLocViews[6] &&
                                      checkedLocViews[7]
                                    }
                                    indeterminate={
                                      locationToggle
                                        ? checkedLocViews[0] !== checkedLocViews[2] ||
                                        checkedLocViews[1] !== checkedLocViews[2]
                                        : false
                                    }
                                    onChange={(event) => handleAllLocViewsCheckboxChange(event)}
                                    disabled={!locationToggle}
                                  />
                                }
                                label={
                                  <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 600 }}
                                  >
                                    VIEWS
                                  </Typography>
                                }
                              />
                            )}
                          {!(
                            checkedLocViews[0] ||
                            checkedLocViews[1] ||
                            checkedLocViews[2] ||
                            checkedLocViews[3] ||
                            checkedLocViews[4] ||
                            checkedLocViews[5] ||
                            checkedLocViews[6] ||
                            checkedLocViews[7]
                          ) && (
                              <FormControlLabel
                                control={
                                  <Checkbox
                                    checked={
                                      checkedLocViews[0] &&
                                      checkedLocViews[1] &&
                                      checkedLocViews[2] &&
                                      checkedLocViews[3] &&
                                      checkedLocViews[4] &&
                                      checkedLocViews[5] &&
                                      checkedLocViews[6] &&
                                      checkedLocViews[7]
                                    }
                                    indeterminate={
                                      locationToggle
                                        ? checkedLocViews[0] !== checkedLocViews[2] ||
                                        checkedLocViews[1] !== checkedLocViews[2]
                                        : false
                                    }
                                    onChange={(event) => handleAllLocViewsCheckboxChange(event)}
                                    disabled={!locationToggle}
                                  />
                                }
                                label={
                                  <Typography
                                    variant="body1"
                                    sx={{ fontWeight: 600, color: 'GrayText' }}
                                  >
                                    VIEWS
                                  </Typography>
                                }
                              />
                            )}
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            {selectedLocViewsItems.map((item, index) => (
                              <Chip
                                key={index}
                                label={item}
                                variant="outlined"
                                color="primary"
                                sx={{
                                  backgroundColor: 'primary.light',
                                  width: 'auto',
                                  ml: 1,
                                  height: '24px',
                                  color: 'primary.main',
                                }}
                              />
                            ))}
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: '0px 16px' }}>
                          <Stack gap={0}>
                            <GenericCheckboxGroup
                              items={locViews}
                              selectedItems={selectedLocViewsItems}
                              disabled={!locationToggle}
                            />
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                      <Accordion>
                        <AccordionSummary
                          expandIcon={<ExpandMoreIcon />}
                          aria-controls="panel1-content"
                          id="panel1-header"
                          sx={{ height: '30px' }}
                        >
                          {(checkedLocConf[0] || checkedLocConf[1]) && (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={checkedLocConf[0] && checkedLocConf[1]}
                                  indeterminate={
                                    locationToggle ? checkedLocConf[0] !== checkedLocConf[1] : false
                                  }
                                  onChange={(event) => handleAllLocConfCheckboxChange(event)}
                                  disabled={!locationToggle}
                                />
                              }
                              label={
                                <Typography
                                  variant="body1"
                                  sx={{ fontWeight: 600 }}
                                >
                                  CONFIGURE
                                </Typography>
                              }
                            />
                          )}
                          {!(checkedLocConf[0] || checkedLocConf[1]) && (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={checkedLocConf[0] && checkedLocConf[1]}
                                  indeterminate={
                                    locationToggle ? checkedLocConf[0] !== checkedLocConf[1] : false
                                  }
                                  onChange={(event) => handleAllLocConfCheckboxChange(event)}
                                  disabled={!locationToggle}
                                />
                              }
                              label={
                                <Typography
                                  variant="body1"
                                  sx={{ fontWeight: 600, color: 'GrayText' }}
                                >
                                  CONFIGURE
                                </Typography>
                              }
                            />
                          )}
                          <Stack
                            direction="row"
                            alignItems="center"
                          >
                            {selectedLocConfItems.map((item, index) => (
                              <Chip
                                key={index}
                                label={item}
                                variant="outlined"
                                color="primary"
                                sx={{
                                  backgroundColor: 'primary.light',
                                  width: 'auto',
                                  ml: 1,
                                  height: '24px',
                                  color: 'primary.main',
                                }}
                              />
                            ))}
                          </Stack>
                        </AccordionSummary>
                        <AccordionDetails sx={{ padding: '0px 16px' }}>
                          <Stack gap={0}>
                            <GenericCheckboxGroup
                              items={locConf}
                              selectedItems={selectedLocConfItems}
                              disabled={!locationToggle}
                            />
                          </Stack>
                        </AccordionDetails>
                      </Accordion>
                    </Scrollbar>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            </Card> */}
          </Stack>
        </Grid>
      </Grid>
    </>
  );
};
