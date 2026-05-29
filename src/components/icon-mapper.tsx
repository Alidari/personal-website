import React from "react";
import {
  SiPython,
  SiJavascript,
  SiTypescript,
  SiPhp,
  SiRuby,
  SiNextdotjs,
  SiReact,
  SiLaravel,
  SiNestjs,
  SiFastapi,
  SiFlutter,
  SiYolo,
  SiPytorch,
  SiTensorflow,
  SiOpencv,
  SiPostgresql,
  SiDocker,
  SiN8N
} from "react-icons/si";
import { Terminal } from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string; color?: string }>> = {
  SiPython: SiPython,
  SiJavascript: SiJavascript,
  SiTypescript: SiTypescript,
  SiPhp: SiPhp,
  SiRuby: SiRuby,
  SiNextdotjs: SiNextdotjs,
  SiReact: SiReact,
  SiLaravel: SiLaravel,
  SiNestjs: SiNestjs,
  SiFastapi: SiFastapi,
  SiFlutter: SiFlutter,
  SiYolo: SiYolo,
  SiPytorch: SiPytorch,
  SiTensorflow: SiTensorflow,
  SiOpencv: SiOpencv,
  SiPostgresql: SiPostgresql,
  SiDocker: SiDocker,
  SiN8N: SiN8N,
};

interface IconMapperProps {
  name: string;
  className?: string;
  color?: string;
}

export function IconMapper({ name, className, color }: IconMapperProps) {
  const IconComponent = iconMap[name];
  if (!IconComponent) {
    // Elegant fallback icon if no match found
    return <Terminal className={className} color={color} />;
  }
  return <IconComponent className={className} color={color} />;
}

export function getIconColor(name: string): string {
  const colors: Record<string, string> = {
    SiPython: "#3776AB",
    SiJavascript: "#F7DF1E",
    SiTypescript: "#3178C6",
    SiPhp: "#777BB4",
    SiRuby: "#CC342D",
    SiNextdotjs: "currentColor",
    SiReact: "#61DAFB",
    SiLaravel: "#FF2D20",
    SiNestjs: "#E0234E",
    SiFastapi: "#05998B",
    SiFlutter: "#02569B",
    SiYolo: "#00FFFF",
    SiPytorch: "#EE4C2C",
    SiTensorflow: "#FF6F00",
    SiOpencv: "#5C3EE8",
    SiPostgresql: "#4169E1",
    SiDocker: "#2496ED",
    SiN8N: "#FF6D5B",
  };
  return colors[name] || "currentColor";
}
