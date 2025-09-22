import React, { FC } from 'react';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import SvgIcon from '@mui/material/SvgIcon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheckCircle } from '@fortawesome/pro-solid-svg-icons';

interface Requirement {
  text: string;
  valid: boolean;
}

interface PasswordTooltipContentProps {
  requirement?: Requirement[];
}

export const PasswordTooltipContent: FC<PasswordTooltipContentProps> = (props) => {
  const { requirement = [] } = props;
  return (
    <List dense>
      {requirement.map((req: Requirement, index: number) => (
        <ListItem key={index}>
          <ListItemIcon>
            <SvgIcon>
              <FontAwesomeIcon
                icon={faCheckCircle}
                color={req.valid ? '#5aba8a' : '#cdcdcd'}
              />
            </SvgIcon>
          </ListItemIcon>
          <ListItemText primary={req.text} />
        </ListItem>
      ))}
    </List>
  );
};