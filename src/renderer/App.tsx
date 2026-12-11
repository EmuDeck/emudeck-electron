import React, { useState, useEffect, useMemo } from 'react';
import {
  MemoryRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import CheckUpdatePage from 'pages/CheckUpdatePage';
import UpdateNotifier from 'components/organisms/UpdateNotifier/UpdateNotifier';
import WelcomePage from 'pages/WelcomePage';
import DeviceSelectorPage from 'pages/DeviceSelectorPage';
import EmulatorSelectorPage from 'pages/EmulatorSelectorPage';
import FrontendSelectorPage from 'pages/FrontendSelectorPage';
import ParserSelectorPage from 'pages/ParserSelectorPage';
import EmulatorConfigurationPage from 'pages/EmulatorConfigurationPage';
import RomStoragePage from 'pages/RomStoragePage';
import AspectRatioSegaPage from 'pages/AspectRatioSegaPage';
import AspectRatioSNESPage from 'pages/AspectRatioSNESPage';
import AspectRatio3DPage from 'pages/AspectRatio3DPage';
import AspectRatioDolphinPage from 'pages/AspectRatioDolphinPage';
import ShadersHandheldsPage from 'pages/ShadersHandheldsPage';
import Shaders2DPage from 'pages/Shaders2DPage';
import Shaders3DPage from 'pages/Shaders3DPage';
import RAAchievementsPage from 'pages/RAAchievementsPage';
import RAAchievementsConfigPage from 'pages/RAAchievementsConfigPage';
import RABezelsPage from 'pages/RABezelsPage';
import PegasusThemePage from 'pages/PegasusThemePage';
import PegasusThemeChoicePage from 'pages/PegasusThemeChoicePage';
import PatroenLoginPage from 'pages/PatroenLoginPage';
import ESDEThemePage from 'pages/ESDEThemePage';
import PowerToolsPage from 'pages/PowerToolsPage';
import PowerControlsPage from 'pages/PowerControlsPage';
import EmuDeckyPage from 'pages/EmuDeckyPage';
import CheckBiosPage from 'pages/CheckBiosPage';
import AutoMapPage from 'pages/AutoMapPage';
import AutoMapConfigPage from 'pages/AutoMapConfigPage';
import ImportExportPage from 'pages/ImportExportPage';

import CHDToolPage from 'pages/CHDToolPage';
import GyroDSUPage from 'pages/GyroDSUPage';
import HelpPage from 'pages/HelpPage';
import EarlyAccessPage from 'pages/EarlyAccessPage';

import UpdateEmusPage from 'pages/UpdateEmusPage';

import CloudSyncPage from 'pages/CloudSyncPage';
import CloudSyncConfigPage from 'pages/CloudSyncConfigPage';
import GameModePage from 'pages/GameModePage';

import ChangeLogPage from 'pages/ChangeLogPage';
import QuickSettingsPage from 'pages/QuickSettingsPage';
import UninstallPage from 'pages/UninstallPage';

import RemotePlayWhateverPage from 'pages/RemotePlayWhateverPage';
import VideoGuidePage from 'pages/VideoGuidePage';
import MigrationPage from 'pages/MigrationPage';
import CopyGamesPage from 'pages/CopyGamesPage';

import ManageEmulatorsPage from 'pages/ManageEmulatorsPage';
import EmulatorsDetailPage from 'pages/EmulatorsDetailPage';

import AutoSavePage from 'pages/AutoSavePage';
import ControllerLayoutPage from 'pages/ControllerLayoutPage';
import ConfirmationPage from 'pages/ConfirmationPage';
import StorePage from 'pages/StorePage';
import LibraryPage from 'pages/LibraryPage';
import PortsPage from 'pages/PortsPage';
import MetroCopPage from 'pages/MetroCopPage';
import EmulatorResolutionPage from 'pages/EmulatorResolutionPage';
import EmulatorConfigResolutionPage from 'pages/EmulatorConfigResolutionPage';

import EndPage from 'pages/EndPage';

import ErrorPage from 'pages/ErrorPage';
import Hotkeys from 'pages/Hotkeys';
import FinishPage from 'pages/FinishPage';

import WindowControls from 'components/atoms/WindowControls/WindowControls';
import { isEmulatorAvailable } from 'components/utils/isEmulatorAvailable';
import { isFrontendAvailable } from 'components/utils/isFrontendAvailable';
import { GlobalContext } from './context/globalContext';

import 'getbasecore/src/utils/reset/core_reset.scss';
import 'getbasecore/src/utils/grid-layout/core_grid-layout.scss';
import 'getbasecore/src/components/atoms/Typography/core_typography.scss';

const branch = require('data/branch.json');

function RouteClass() {
  const location = useLocation();

  useEffect(() => {
    const name = location.pathname.replace(/^\//, '') || 'root';
    document.body.dataset.route = name;
    return () => delete document.body.dataset.route;
  }, [location]);

  return null;
}

function LaunchRouteHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = window.electron?.ipcRenderer?.on(
      'navigate-to-route',
      (route) => {
        if (
          typeof route === 'string' &&
          route.startsWith('/emulators-detail/')
        ) {
          navigate(route);
        }
      },
    );
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, [navigate]);

  return null;
}

export default function App() {
  const [stateAside, setStateAside] = useState({
    links: false,
  });

  useEffect(() => {
    document.body.dataset.platform = window.electron?.platform ?? '';
    // Trick to check type of scrollbars on macos
    const checkScrollbars = () => {
      const probe = document.createElement('div');
      probe.style.cssText =
        'position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll';
      document.documentElement.appendChild(probe);
      document.body.dataset.scrollbars =
        probe.offsetWidth - probe.clientWidth > 0 ? 'classic' : 'overlay';
      probe.remove();
    };
    checkScrollbars();
    window.addEventListener('focus', checkScrollbars);
    return () => window.removeEventListener('focus', checkScrollbars);
  }, []);

  const [stateCurrentConfigs, setStateCurrentConfigs] = useState({
    ra: { id: 'ra', code: 'RetroArch', version: 0 },
    dolphin: { id: 'dolphin', code: 'Dolphin', version: 0 },
    primehack: { id: 'primehack', code: 'Primehack', version: 0 },
    ppsspp: { id: 'ppsspp', code: 'PPSSPP', version: 0 },
    duckstation: { id: 'duckstation', code: 'Duckstation', version: 0 },
    melonds: { id: 'melonds', code: 'melonDS', version: 0 },
    azahar: { id: 'azahar', code: 'Azahar', version: 0 },
    pcsx2: { id: 'pcsx2', code: 'PCSX2QT', version: 0 },
    armsx2: { id: 'armsx2', code: 'ARMSX2', version: 0 },
    rpcs3: { id: 'rpcs3', code: 'RPCS3', version: 0 },
    yuzu: { id: 'yuzu', code: 'Yuzu', version: 0 },
    eden: { id: 'eden', code: 'Eden', version: 0 },
    citron: { id: 'citron', code: 'Citron', version: 0 },
    ryujinx: { id: 'ryujinx', code: 'Ryujinx', version: 0 },
    xemu: { id: 'xemu', code: 'Xemu', version: 0 },
    cemu: { id: 'cemu', code: 'Cemu', version: 0 },
    srm: { id: 'srm', code: 'SRM', version: 0 },
    rmg: { id: 'rmg', code: 'RMG', version: 0 },
    esde: { id: 'esde', code: 'ESDE', version: 0 },
    pegasus: { id: 'pegasus', code: 'Pegasus', version: 0 },
    mame: { id: 'mame', code: 'MAME', version: 0 },
    vita3k: { id: 'vita3k', code: 'Vita3k', version: 0 },
    flycast: { id: 'flycast', code: 'Flycast', version: 0 },
    scummvm: { id: 'scummvm', code: 'ScummVM', version: 0 },
    xenia: { id: 'xenia', code: 'Xenia', version: 0 },
    mgba: { id: 'mgba', code: 'mGBA', version: 0 },
    ares: { id: 'ares', code: 'ares', version: 0 },
    shadps4: { id: 'shadps4', code: 'ShadPS4', version: 0 },
    kytyps5: { id: 'kytyps5', code: 'KYTYPS5', version: 0 },
    zsnes: { id: 'zsnes', code: 'ZSNES', version: 0 },
  });

  const [state, setState] = useState({
    app: 'electron',
    yuzuEAtoken: null,
    patreonToken: null,
    patreonStatus: false,
    version: '',
    gamemode: false,
    branch: branch.branch,
    command: '',
    debug: false,
    debugText: '',
    second: false,
    mode: null,
    system: '',
    arch: '',
    systemName: '',
    device: 'Steam Deck',
    storage: null,
    storagePath: null,
    SDID: '',
    bezels: true,
    powerTools: false,
    GyroDSU: false,
    cloudSync: undefined,
    cloudSyncType: 'Sync',
    cloudSyncStatus: false,
    sudoPass: 'Decky!',
    language: 'en',
    achievements: {
      user: '',
      pass: '',
      token: '',
      hardcore: false,
    },
    autosave: false,
    automap: {
      dolphin: true,
      yuzu: true, // All Switch emus
      cemu: true,
    },
    ar: {
      sega: 43,
      snes: 43,
      classic3d: 43,
      dolphin: 43,
    },
    shaders: {
      handhelds: false,
      classic: false,
      classic3d: false,
    },
    themeESDE: [
      'https://github.com/anthonycaccese/epic-noir-revisited-es-de.git',
      'epic-noir-revisited-es-de',
    ],
    themePegasus: ['https://github.com/PlayingKarrde/gameOS.git', 'gameOS'],
    homebrewGames: false,
    installEmus: {
      ares: {
        id: 'ares',
        status: false,
        installed: undefined,
        name: 'ares',
        platforms: 'Retro Systems',
      },
      armsx2: {
        id: 'armsx2',
        status: true,
        installed: undefined,
        name: 'ARMSX2',
        platforms: 'Playstation 2',
      },
      bigpemu: {
        id: 'bigpemu',
        status: false,
        installed: undefined,
        name: 'BigPEmu',
        platforms: 'Jaguar',
      },
      cemu: {
        id: 'cemu',
        status: true,
        installed: undefined,
        name: 'Cemu',
        platforms: 'Nintendo WiiU',
      },
      citron: {
        id: 'citron',
        status: false,
        installed: undefined,
        name: 'Citron',
        platforms: 'Nintendo Switch',
      },
      dolphin: {
        id: 'dolphin',
        status: true,
        installed: undefined,
        name: 'Dolphin',
        platforms: 'GameCube & Wii',
      },
      duckstation: {
        id: 'duckstation',
        status: true,
        installed: undefined,
        name: 'DuckStation',
        platforms: 'Playstation',
      },
      flycast: {
        id: 'flycast',
        status: false,
        installed: undefined,
        name: 'Flycast',
        platforms: 'Dreamcast',
      },
      azahar: {
        id: 'azahar',
        status: true,
        installed: undefined,
        name: 'Azahar',
        platforms: 'Nintendo 3DS',
      },
      mame: {
        id: 'mame',
        status: false,
        name: 'MAME',
        platforms: 'Arcade',
      },
      melonds: {
        id: 'melonds',
        status: true,
        installed: undefined,
        name: 'melonDS',
        platforms: 'Nintendo DS',
      },
      mgba: {
        id: 'mgba',
        status: false,
        installed: undefined,
        name: 'mGBA',
        platforms: 'GameBoy Advance',
      },
      model2: {
        id: 'model2',
        status: true,
        installed: undefined,
        name: 'Model2',
        platforms: 'Arcade',
      },
      pcsx2: {
        id: 'pcsx2',
        status: true,
        installed: undefined,
        name: 'PCSX2',
        platforms: 'Playstation 2',
      },
      ppsspp: {
        id: 'ppsspp',
        status: true,
        installed: undefined,
        name: 'PPSSPP',
        platforms: 'Sony PSP',
      },
      primehack: {
        id: 'primehack',
        status: true,
        installed: undefined,
        name: 'Primehack',
        platforms: 'Metroid Prime',
      },
      ra: {
        id: 'ra',
        status: true,
        installed: undefined,
        name: 'RetroArch',
        platforms: 'Retro systems',
      },
      rmg: {
        id: 'rmg',
        status: false,
        installed: undefined,
        name: "Rosalie's Mupen Gui",
        platforms: 'Nintendo 64',
      },
      rpcs3: {
        id: 'rpcs3',
        status: true,
        installed: undefined,
        name: 'RPCS3',
        platforms: 'Playstation 3',
      },
      ryujinx: {
        id: 'ryujinx',
        status: true,
        installed: undefined,
        name: 'Ryujinx',
        platforms: 'Nintendo Switch',
      },
      scummvm: {
        id: 'scummvm',
        status: true,
        installed: undefined,
        name: 'ScummVM',
        platforms: 'DOS Games',
      },
      shadps4: {
        id: 'shadps4',
        status: true,
        installed: undefined,
        name: 'ShadPS4',
        platforms: 'Playstation 4',
      },
      kytyps5: {
        id: 'kytyps5',
        status: true,
        installed: undefined,
        name: 'KytyPS5',
        platforms: 'PlayStation 5',
      },
      zsnes: {
        id: 'zsnes',
        status: false,
        installed: undefined,
        name: 'SUPER ZSNES',
        platforms: 'Super Nintendo',
      },
      supermodel: {
        id: 'supermodel',
        status: true,
        installed: undefined,
        name: 'Supermodel',
        platforms: 'Arcade',
      },
      vita3k: {
        id: 'vita3k',
        status: true,
        installed: undefined,
        name: 'Vita3K',
        platforms: 'PS Vita',
      },
      xemu: {
        id: 'xemu',
        status: true,
        installed: undefined,
        name: 'Xemu',
        platforms: 'Xbox',
      },
      xenia: {
        id: 'xenia',
        status: true,
        installed: false,
        name: 'Xenia',
        platforms: 'Xbox 360',
      },
      yuzu: {
        id: 'yuzu',
        status: false,
        installed: undefined,
        name: 'Yuzu',
        platforms: 'Nintendo Switch',
      },
      eden: {
        id: 'eden',
        status: false,
        installed: undefined,
        name: 'Eden',
        platforms: 'Nintendo Switch',
      },
      srm: {
        id: 'srm',
        status: true,
        installed: undefined,
        name: 'Steam Rom Manager',
      },
    },
    overwriteConfigEmus: {
      ares: { id: 'ares', status: false, name: 'ares' },
      armsx2: { id: 'armsx2', status: true, name: 'ARMSX2' },
      bigpemu: {
        id: 'bigpemu',
        status: false,
        name: 'BigPEmu',
      },
      cemu: { id: 'cemu', status: true, name: 'Cemu' },
      dolphin: { id: 'dolphin', status: true, name: 'Dolphin' },
      duckstation: { id: 'duckstation', status: true, name: 'DuckStation' },
      flycast: { id: 'flycast', status: false, name: 'Flycast' },
      azahar: { id: 'azahar', status: true, name: 'Azahar' },
      mame: { id: 'mame', status: false, name: 'MAME' },
      melonds: { id: 'melonds', status: true, name: 'melonDS' },
      mgba: { id: 'mgba', status: false, name: 'mGBA' },
      model2: { id: 'model2', status: true, name: 'Model2' },
      pcsx2: { id: 'pcsx2', status: true, name: 'PCSX2' },
      ppsspp: { id: 'ppsspp', status: true, name: 'PPSSPP' },
      primehack: { id: 'primehack', status: true, name: 'Primehack' },
      ra: { id: 'ra', status: true, name: 'RetroArch' },
      rmg: { id: 'rmg', status: false, name: "Rosalie's Mupen Gui" },
      rpcs3: { id: 'rpcs3', status: true, name: 'RPCS3' },
      ryujinx: { id: 'ryujinx', status: true, name: 'Ryujinx' },
      scummvm: { id: 'scummvm', status: true, name: 'ScummVM' },
      shadps4: {
        id: 'shadps4',
        status: true,
        name: 'ShadPS4',
      },
      kytyps5: { id: 'kytyps5', status: true, name: 'KytyPS5' },
      zsnes: { id: 'zsnes', status: false, name: 'SUPER ZSNES' },
      supermodel: { id: 'supermodel', status: true, name: 'Supermodel' },
      vita3k: { id: 'vita3k', status: true, name: 'Vita3K' },
      xenia: { id: 'xenia', status: true, name: 'Xenia' },
      xemu: { id: 'xemu', status: true, name: 'Xemu' },
      yuzu: { id: 'yuzu', status: false, name: 'Yuzu' },
      eden: { id: 'eden', status: false, name: 'Eden' },
      citron: { id: 'citron', status: false, name: 'Citron' },
      esde: { id: 'esde', status: true, name: 'EmulationStation DE' },
      pegasus: { id: 'pegasus', status: false, name: 'Pegasus' },
      srm: { id: 'srm', status: true, name: 'Steam Rom Manager' },
    },
    installFrontends: {
      esde: {
        id: 'esde',
        status: false,
        installed: undefined,
        name: 'EmulationStation-DE',
        desc: 'frontends.esde.desc',
      },
      pegasus: {
        id: 'pegasus',
        status: false,
        installed: undefined,
        name: 'Pegasus',
        desc: 'frontends.pegasus.desc',
      },
      steam: {
        id: 'steam',
        status: false,
        installed: undefined,
        name: 'Steam Library',
        desc: 'frontends.steam.desc',
      },
      library: {
        id: 'library',
        status: false,
        installed: undefined,
        name: 'EmuDeck Library',
        desc: 'frontends.library.desc',
      },
    },
    emulatorAlternative: {
      gba: 'multiemulator',
      mame: 'multiemulator',
      n64: 'multiemulator',
      nds: 'melonds',
      psp: 'ppsspp',
      psx: 'duckstation',
      scummvm: 'scummvm',
      multiemulator: 'ra',
      dreamcast: 'multiemulator',
    },
    controllerLayout: 'baxy',
    revertParsers: false,
    resolutions: {
      dolphin: '720P',
      duckstation: '720P',
      pcsx2: '720P', // Used for ARMSX2 too
      yuzu: '720P', // Used for all Switch emulators
      ppsspp: '720P',
      rpcs3: '720P',
      ryujinx: '720P',
      xemu: '720P',
      cemu: '720P',
      xenia: '720P',
      azahar: '720P',
      vita3k: '720P',
      flycast: '720P',
      melonds: '720P',
    },
  });

  // Disable emulators that are not avaiable ( ARM vs X86)
  useEffect(() => {
    if (!state.arch) return;
    const emusToHide = (
      Object.keys(state.installEmus) as (keyof typeof state.installEmus)[]
    ).filter((id) => !isEmulatorAvailable(id, state.system, state.arch));

    emusToHide.forEach((emuToHide) => {
      if (
        !state.installEmus[emuToHide].status &&
        !state.overwriteConfigEmus[emuToHide].status
      ) {
        return;
      }

      setState((prev) => ({
        ...prev,
        installEmus: {
          ...prev.installEmus,
          [emuToHide]: { ...prev.installEmus[emuToHide], status: false },
        },
        overwriteConfigEmus: {
          ...prev.overwriteConfigEmus,
          [emuToHide]: {
            ...prev.overwriteConfigEmus[emuToHide],
            status: false,
          },
        },
      }));
    });
  }, [state.arch, state.system, state.installEmus, state.overwriteConfigEmus]);

  useEffect(() => {
    if (!state.arch) return;
    const frontendsToHide = (
      Object.keys(
        state.installFrontends,
      ) as (keyof typeof state.installFrontends)[]
    ).filter((id) => !isFrontendAvailable(id, state.system, state.arch));

    frontendsToHide.forEach((frontendToHide) => {
      if (!state.installFrontends[frontendToHide].status) {
        return;
      }

      setState((prev) => ({
        ...prev,
        installFrontends: {
          ...prev.installFrontends,
          [frontendToHide]: {
            ...prev.installFrontends[frontendToHide],
            status: false,
          },
        },
      }));
    });
  }, [state.arch, state.system, state.installFrontends]);

  const contextValue = useMemo(
    () => ({
      state,
      setState,
      stateCurrentConfigs,
      setStateCurrentConfigs,
      stateAside,
      setStateAside,
    }),
    [state, stateCurrentConfigs, stateAside],
  );

  return (
    <GlobalContext.Provider value={contextValue}>
      <Router initialEntries={[window.electron?.startupRoute || '/']}>
        <RouteClass />
        <LaunchRouteHandler />
        <Routes>
          <Route exact path="/" element={<PatroenLoginPage />} />
          <Route exact path="/error" element={<ErrorPage />} />
          <Route exact path="/check-updates" element={<CheckUpdatePage />} />

          <Route exact path="/welcome" element={<WelcomePage />} />
          <Route
            exact
            path="/device-selector"
            element={<DeviceSelectorPage />}
          />
          <Route
            exact
            path="/emulator-selector"
            element={<EmulatorSelectorPage />}
          />
          <Route exact path="/automap" element={<AutoMapPage />} />
          <Route
            exact
            path="/automap-configuration"
            element={<AutoMapConfigPage />}
          />
          <Route exact path="/import-export" element={<ImportExportPage />} />

          <Route
            exact
            path="/frontend-selector"
            element={<FrontendSelectorPage />}
          />
          <Route
            exact
            path="/parser-selector"
            element={<ParserSelectorPage />}
          />
          <Route
            exact
            path="/emulator-configuration"
            element={<EmulatorConfigurationPage />}
          />
          <Route
            exact
            path="/emulator-resolution"
            element={<EmulatorResolutionPage />}
          />
          <Route
            exact
            path="/change-resolution"
            element={<EmulatorConfigResolutionPage />}
          />
          <Route exact path="/patreon-login" element={<PatroenLoginPage />} />

          <Route exact path="/rom-storage" element={<RomStoragePage />} />
          <Route exact path="/RA-bezels" element={<RABezelsPage />} />

          <Route exact path="/auto-save" element={<AutoSavePage />} />
          <Route
            exact
            path="/controller-layout"
            element={<ControllerLayoutPage />}
          />

          <Route exact path="/confirmation" element={<ConfirmationPage />} />
          <Route exact path="/store" element={<StorePage key="store" />} />
          <Route
            exact
            path="/remix"
            element={<StorePage key="remix" site="remix" />}
          />
          <Route exact path="/library" element={<LibraryPage />} />
          <Route exact path="/ports" element={<PortsPage />} />
          <Route exact path="/metro-cop" element={<MetroCopPage />} />

          <Route
            exact
            path="/RA-achievements"
            element={<RAAchievementsPage />}
          />

          <Route
            exact
            path="/RA-achievements-config"
            element={<RAAchievementsConfigPage />}
          />

          <Route
            exact
            path="/aspect-ratio-sega"
            element={<AspectRatioSegaPage />}
          />
          <Route
            exact
            path="/aspect-ratio-snes"
            element={<AspectRatioSNESPage />}
          />
          <Route
            exact
            path="/aspect-ratio-3d"
            element={<AspectRatio3DPage />}
          />
          <Route
            exact
            path="/aspect-ratio-dolphin"
            element={<AspectRatioDolphinPage />}
          />
          <Route
            exact
            path="/shaders-handhelds"
            element={<ShadersHandheldsPage />}
          />
          <Route exact path="/shaders-classic" element={<Shaders2DPage />} />
          <Route exact path="/shaders-3d-classic" element={<Shaders3DPage />} />
          <Route exact path="/gyrodsu" element={<GyroDSUPage />} />
          <Route exact path="/power-tools" element={<PowerToolsPage />} />
          <Route exact path="/power-controls" element={<PowerControlsPage />} />
          <Route exact path="/decky-controls" element={<EmuDeckyPage />} />
          <Route exact path="/help" element={<HelpPage />} />
          <Route exact path="/early-access" element={<EarlyAccessPage />} />

          <Route exact path="/chd-tool" element={<CHDToolPage />} />
          <Route exact path="/change-log" element={<ChangeLogPage />} />
          <Route exact path="/settings" element={<QuickSettingsPage />} />
          <Route exact path="/check-bios" element={<CheckBiosPage />} />

          <Route exact path="/emulators" element={<ManageEmulatorsPage />}>
            <Route path=":emulator" element={<ManageEmulatorsPage />} />
          </Route>

          <Route path="/emulators-detail" element={<EmulatorsDetailPage />}>
            <Route path=":emulator" element={<EmulatorsDetailPage />} />
            <Route path="" element={<EmulatorsDetailPage />} />
          </Route>

          <Route exact path="/uninstall" element={<UninstallPage />} />
          <Route
            exact
            path="/remote-play-whatever"
            element={<RemotePlayWhateverPage />}
          />

          <Route exact path="/video-guide" element={<VideoGuidePage />} />
          <Route exact path="/migration" element={<MigrationPage />} />
          <Route exact path="/copy-games" element={<CopyGamesPage />} />
          <Route exact path="/update-emulators" element={<UpdateEmusPage />} />

          <Route exact path="/cloud-sync" element={<CloudSyncPage />}>
            <Route path=":type" element={<CloudSyncPage />} />
          </Route>
          <Route exact path="/game-mode" element={<GameModePage />}>
            <Route path=":type" element={<GameModePage />} />
          </Route>
          <Route
            exact
            path="/cloud-sync-config"
            element={<CloudSyncConfigPage />}
          >
            <Route path=":type" element={<CloudSyncConfigPage />} />
          </Route>

          <Route exact path="/pegasus-theme" element={<PegasusThemePage />} />
          <Route
            exact
            path="/pegasus-theme-choice"
            element={<PegasusThemeChoicePage />}
          />
          <Route exact path="/esde-theme" element={<ESDEThemePage />} />
          <Route exact path="/end" element={<EndPage />} />
          <Route exact path="/hotkeys" element={<Hotkeys />} />
          <Route exact path="/finish" element={<FinishPage />} />
        </Routes>
        <UpdateNotifier />
        <WindowControls />
      </Router>
    </GlobalContext.Provider>
  );
}
