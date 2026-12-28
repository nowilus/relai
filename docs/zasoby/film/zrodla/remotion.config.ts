// Remotion CLI settings of the RelAI film (plan NOWY_WYGLAD, E7). Frames as PNG: the bars are
// small text on flat color, which JPEG smears.
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('png');
Config.setOverwriteOutput(true);
Config.setEntryPoint('./src/index.ts');
// 21 instead of the default 18: the painted scenes make 28 MB of the film instead of 48, and the player streams it.
Config.setCrf(21);
