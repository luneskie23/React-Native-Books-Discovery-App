import React from 'react';
import Feather from 'react-native-vector-icons/Feather';

export type FeatherIconName = React.ComponentProps<typeof Feather>['name'];

interface AppIconProps {
  name: FeatherIconName;
  size?: number;
  color: string;
  testID?: string;
}

export const AppIcon: React.FC<AppIconProps> = ({
  name,
  size = 20,
  color,
  testID,
}) => {
  return <Feather name={name} size={size} color={color} testID={testID} />;
};
