/**
 * TabBar.tsx
 * Copyright (c) 2023 James Ugbanu.
 * Licensed under the MIT License.
 */

import { Text } from '@rneui/themed';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef } from 'react';
import { Animated, Platform, TouchableOpacity, View } from 'react-native';
import SvgIcon from '../../components/SvgIcon';
import { TAB_BAR_HEIGHT } from '../../constants';
import { useAppTheme } from '../../hooks/useAppTheme';
import GlassSurface from '../surfaces/GlassSurface';
import { styles } from './styles';

type TabBarItemProps = {
  label: string;
  focused: boolean;
  color: string;
  accessibilityLabel?: string;
  testID?: string;
  onPress: () => void;
  onLongPress: () => void;
};

const TabBarItem = ({
  label,
  focused,
  color,
  accessibilityLabel,
  testID,
  onPress,
  onLongPress,
}: TabBarItemProps) => {
  const scale = useRef(new Animated.Value(focused ? 1 : 0.92)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: focused ? 1 : 0.92,
      damping: 12,
      stiffness: 220,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [focused, scale]);

  return (
    <TouchableOpacity
      style={styles().navItem}
      accessibilityRole='button'
      accessibilityState={focused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      <View style={styles().center}>
        <Animated.View style={{ transform: [{ scale }] }}>
          <SvgIcon
            name={label.toLowerCase()}
            color={color}
            isFocused={focused}
            width={30}
            height={30}
          />
        </Animated.View>
        <Text style={[styles().navText, { color }]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
};

type TabBarProps = {
  style?: { [key: string]: any };
  navigation?: any;
  height?: number;
  state: any;
  descriptors: any;
};

const TabBar = (props: TabBarProps) => {
  const { style, navigation, height = TAB_BAR_HEIGHT, state, descriptors } = props;
  const { colors } = useAppTheme();

  const onPress = (route, isFocused) => {
    Haptics.selectionAsync().catch(() => undefined);
    const event = navigation.emit({
      type: 'tabPress',
      target: route.key,
      canPreventDefault: true,
    });

    if (!isFocused && !event.defaultPrevented) {
      // The `merge: true` option makes sure that the params inside the tab screen are preserved
      navigation.navigate({ name: route.name, merge: true });
    }
  };
  const onLongPress = (route) => {
    navigation.emit({
      type: 'tabLongPress',
      target: route.key,
    });
  };

  return (
    <GlassSurface
      surfaceRole='chrome'
      style={[styles(height).container, style]}
      contentStyle={styles().content}
    >
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label =
          options.tabBarLabel !== undefined
            ? options.tabBarLabel
            : options.title !== undefined
              ? options.title
              : route.name;

        const isFocused = state.index === index;
        return (
          <TabBarItem
            label={label}
            focused={isFocused}
            color={isFocused ? colors.accent : colors.textSecondary}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={() => onPress(route, isFocused)}
            onLongPress={() => onLongPress(route)}
            key={index}
          />
        );
      })}
    </GlassSurface>
  );
};

export default TabBar;
