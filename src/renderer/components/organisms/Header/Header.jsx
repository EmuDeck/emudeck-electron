import React, { useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { PropTypes } from 'prop-types';
import { GlobalContext } from 'context/globalContext';
import { BtnSimple, FormInputSimple } from 'getbasecore/Atoms';
import { Dropdown } from 'getbasecore/Molecules';
import Toasty from 'components/atoms/Toasty/Toasty';
import EmuModal from 'components/molecules/EmuModal/EmuModal';
import ProgressBar from 'components/atoms/ProgressBar/ProgressBar';

import './Header.scss';
import flagEN from 'assets/flags/en.svg';
import flagES from 'assets/flags/es.svg';
import flagFR from 'assets/flags/fr.svg';
import flagIT from 'assets/flags/it.svg';
import flagUK from 'assets/flags/uk.svg';

function HeaderElectron({ title, bold }) {
  const { t, i18n } = useTranslation();
  const { state, setState } = useContext(GlobalContext);
  const { debug, version, branch, command, second, system } = state;
  const ipcChannel = window.electron.ipcRenderer;

  //Prevent users closing the app before finishing the installation
  //   useEffect(() => {
  //     const handleBeforeUnload = (event) => {
  //       const confirmationMessage = 'Finish the installation please';
  //       event.returnValue = confirmationMessage; // Esto funciona en navegadores y Electron.
  //       return confirmationMessage; // Mostrará la alerta de confirmación.
  //     };
  //
  //     if (!second) {
  //       window.addEventListener('beforeunload', handleBeforeUnload);
  //     } else {
  //       window.removeEventListener('beforeunload', handleBeforeUnload);
  //     }
  //     return () => {
  //       window.removeEventListener('beforeunload', handleBeforeUnload);
  //     };
  //   }, [second]);

  let lngs = {
    en: {
      nativeName: <img src={flagEN} alt={t('languages.en')} />,
    },
    es: {
      nativeName: <img src={flagES} alt={t('languages.es')} />,
    },
    fr: {
      nativeName: <img src={flagFR} alt={t('languages.fr')} />,
    },
    it: {
      nativeName: <img src={flagIT} alt={t('languages.it')} />,
    },
    uk: {
      nativeName: <img src={flagUK} alt={t('languages.uk')} />,
    },
  };

  // Release channel selector (top right, next to the version)
  const releaseChannels = window.electron.isFlatpak
    ? ['main', 'beta']
    : ['main', 'beta', 'early', 'early-unstable'];
  const [channelModal, setChannelModal] = useState(false);
  const [channelMenu, setChannelMenu] = useState(0);
  const targetChannel = useRef(null);

  const channelName = (id) =>
    t(`Header.channels.${id}`, { defaultValue: id.toUpperCase() });

  const closeChannelModal = () => setChannelModal(false);

  const channelProgressModal = (channel, body, percent) => ({
    active: true,
    header: (
      <span className="h4">
        {t('Header.channel.updating', { channel: channelName(channel) })}
      </span>
    ),
    body: <p>{body}</p>,
    footer:
      percent === undefined ? (
        <ProgressBar css="progress--success" infinite max="100" />
      ) : (
        <ProgressBar css="progress--success" value={percent} max="100" />
      ),
    css: 'emumodal--xs',
  });

  const channelResultModal = (header, body) => ({
    active: true,
    header: <span className="h4">{header}</span>,
    body: <p>{body}</p>,
    footer: (
      <BtnSimple css="btn-simple--1" type="button" onClick={closeChannelModal}>
        {t('general.close')}
      </BtnSimple>
    ),
    css: 'emumodal--xs',
  });

  const switchChannel = (channel) => {
    targetChannel.current = channel;
    setChannelModal(
      channelProgressModal(channel, t('Header.channel.checking')),
    );
    ipcChannel.sendMessage('update-channel', [channel]);
  };

  useEffect(() => {
    const unsubscribe = ipcChannel.on('update-channel-out', (message) => {
      const [status, payload] = message;
      const channel = targetChannel.current || branch;
      switch (status) {
        case 'checking':
          setChannelModal(
            channelProgressModal(payload, t('Header.channel.checking')),
          );
          break;
        case 'downloading':
          // Show the changelog on the first launch after the channel switch
          localStorage.setItem('show_changelog', true);
          setChannelModal(
            channelProgressModal(
              channel,
              t('Header.channel.downloading', { version: payload?.version }),
              0,
            ),
          );
          break;
        case 'progress':
          setChannelModal(
            channelProgressModal(
              channel,
              t('Header.channel.downloadingPercent', { percent: payload }),
              payload,
            ),
          );
          break;
        case 'installing':
          setChannelModal(
            channelProgressModal(channel, t('Header.channel.installing')),
          );
          break;
        case 'same-version':
          setChannelModal(
            channelResultModal(
              t('general.warning'),
              t('Header.channel.sameVersion', { version: payload?.version }),
            ),
          );
          break;
        case 'error':
        default:
          setChannelModal(
            channelResultModal(
              t('general.error'),
              payload === 'DEV MODE'
                ? t('Header.channel.devMode')
                : t('Header.channel.error', { error: payload }),
            ),
          );
          break;
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branch]);

  const askChannel = (channel) => {
    if (channel === branch) return;
    const changelogSystem = ['darwin', 'win32', 'SteamOS'].includes(system)
      ? system
      : 'linux';
    setChannelModal({
      active: true,
      header: <span className="h4">{t('Header.channel.confirmTitle')}</span>,
      body: (
        <>
          <p>
            {t('Header.channel.confirmBody', {
              from: channelName(branch),
              to: channelName(channel),
            })}
          </p>
          <p>{t('Header.channel.confirmNote')}</p>
        </>
      ),
      footer: (
        <>
          <BtnSimple
            css="btn-simple--1"
            type="button"
            onClick={() => switchChannel(channel)}
          >
            {t('general.update')}
          </BtnSimple>
          <BtnSimple
            css="btn-simple--2"
            type="link"
            aria={t('CheckUpdatePage.found.changelog')}
            target="_blank"
            href={`https://cloud.emudeck.com/changelog/changelog.php?c=${channel}&s=${changelogSystem}`}
          >
            {t('CheckUpdatePage.found.changelog')}
          </BtnSimple>
          <BtnSimple
            css="btn-simple--3"
            type="button"
            onClick={closeChannelModal}
          >
            {t('general.cancel')}
          </BtnSimple>
        </>
      ),
      css: 'emumodal--xs',
    });
  };

  const toggleDebug = (e) => {
    switch (e.detail) {
      case 2:
        setState({
          ...state,
          debug: !debug,
        });
        break;
      default:
        break;
    }
  };

  const moreZoom = () => {
    ipcChannel.sendMessage('moreZoom');
  };
  const lessZoom = () => {
    ipcChannel.sendMessage('lessZoom');
  };

  const runCommand = () => {
    const idMessage = Math.random();
    ipcChannel.sendMessage('emudeck', [`${idMessage}|||${command}`]);
    ipcChannel.once(idMessage, (message) => {});
  };
  const saveCommand = (e) => {
    setState({ ...state, command: e.target.value });
  };

  useEffect(() => {
    if (debug === true) {
      ipcChannel.sendMessage('debug');
    }
  }, [debug, ipcChannel]);

  // Xmas
  const d = new Date();
  const month = d.getMonth();
  const snowFlakes = [];

  if (month === 11) {
    // eslint-disable-next-line no-plusplus
    for (let i = 0; i < 150; i++) {
      snowFlakes.push(<div className="snow" />);
    }
  }

  return (
    <>
      <header className="header">
        <div className="header__logo">
          <svg
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            onClick={() => {
              setState({ ...state, toasty: true });
            }}
          >
            <g clip-path="url(#clip0_21_1896)">
              <g filter="url(#filter0_d_21_1896)">
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M14.0505 16.3773L22.8423 7.5856C23.2422 8.21222 23.4731 8.95706 23.4709 9.75593L23.4465 18.7126C23.4393 21.3427 20.2525 22.6475 18.403 20.7776L14.0505 16.3773Z"
                  fill="url(#paint0_linear_21_1896)"
                />
              </g>
              <g filter="url(#filter1_d_21_1896)">
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M14.0503 16.3775L22.8421 7.58581C22.1264 6.46437 20.8698 5.72159 19.4401 5.72548L8.50335 5.75528C6.28331 5.76133 4.48851 7.56596 4.4946 9.78601L4.51903 18.7056C4.52621 21.3279 7.69697 22.6362 9.55122 20.7819L14.0032 16.3299L14.0503 16.3775Z"
                  fill="url(#paint1_linear_21_1896)"
                />
                <path
                  d="M14.0511 16.1027L14.004 16.0551L13.8662 16.1929L9.41418 20.6449C7.68184 22.3772 4.71955 21.155 4.71284 18.7051L4.6884 9.78548C4.68262 7.67247 6.39087 5.95485 8.50388 5.94909L19.4406 5.91929C20.7456 5.91573 21.8993 6.56567 22.5927 7.56111L14.0511 16.1027Z"
                  stroke="url(#paint2_linear_21_1896)"
                  stroke-width="0.387616"
                />
              </g>
              <g opacity="0.8" filter="url(#filter2_d_21_1896)">
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M11.3523 9.74187C11.3523 9.29786 10.9923 8.93792 10.5483 8.93792C10.1043 8.93792 9.74439 9.29786 9.74439 9.74187L9.74439 10.9708L8.56146 10.9708C8.11746 10.9708 7.75752 11.3307 7.75752 11.7747C7.75752 12.2187 8.11746 12.5787 8.56146 12.5787L9.74439 12.5787L9.74439 13.7616C9.74439 14.2056 10.1043 14.5655 10.5483 14.5655C10.9923 14.5655 11.3523 14.2056 11.3523 13.7616L11.3523 12.5787L12.5812 12.5787C13.0252 12.5787 13.3851 12.2187 13.3851 11.7747C13.3851 11.3307 13.0252 10.9708 12.5812 10.9708L11.3523 10.9708L11.3523 9.74187Z"
                  fill="white"
                />
              </g>
            </g>
            <defs>
              <filter
                id="filter0_d_21_1896"
                x="11.9835"
                y="6.03514"
                width="13.5545"
                height="18.2072"
                filterUnits="userSpaceOnUse"
                color-interpolation-filters="sRGB"
              >
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset dy="0.516822" />
                <feGaussianBlur stdDeviation="1.03364" />
                <feComposite in2="hardAlpha" operator="out" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.4 0"
                />
                <feBlend
                  mode="normal"
                  in2="BackgroundImageFix"
                  result="effect1_dropShadow_21_1896"
                />
                <feBlend
                  mode="normal"
                  in="SourceGraphic"
                  in2="effect1_dropShadow_21_1896"
                  result="shape"
                />
              </filter>
              <filter
                id="filter1_d_21_1896"
                x="-11.5054"
                y="-9.75771"
                width="50.3477"
                height="47.9257"
                filterUnits="userSpaceOnUse"
                color-interpolation-filters="sRGB"
              >
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset dy="0.516822" />
                <feGaussianBlur stdDeviation="8" />
                <feComposite in2="hardAlpha" operator="out" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0"
                />
                <feBlend
                  mode="normal"
                  in2="BackgroundImageFix"
                  result="effect1_dropShadow_21_1896"
                />
                <feBlend
                  mode="normal"
                  in="SourceGraphic"
                  in2="effect1_dropShadow_21_1896"
                  result="shape"
                />
              </filter>
              <filter
                id="filter2_d_21_1896"
                x="5.69004"
                y="7.21519"
                width="9.7625"
                height="9.7622"
                filterUnits="userSpaceOnUse"
                color-interpolation-filters="sRGB"
              >
                <feFlood flood-opacity="0" result="BackgroundImageFix" />
                <feColorMatrix
                  in="SourceAlpha"
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                  result="hardAlpha"
                />
                <feOffset dy="0.344548" />
                <feGaussianBlur stdDeviation="1.03364" />
                <feComposite in2="hardAlpha" operator="out" />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0"
                />
                <feBlend
                  mode="normal"
                  in2="BackgroundImageFix"
                  result="effect1_dropShadow_21_1896"
                />
                <feBlend
                  mode="normal"
                  in="SourceGraphic"
                  in2="effect1_dropShadow_21_1896"
                  result="shape"
                />
              </filter>
              <linearGradient
                id="paint0_linear_21_1896"
                x1="36.2393"
                y1="10.5211"
                x2="8.7533"
                y2="-10.6955"
                gradientUnits="userSpaceOnUse"
              >
                <stop stop-color="#99A3FF" />
                <stop offset="1" stop-color="#F6A2D8" />
              </linearGradient>
              <linearGradient
                id="paint1_linear_21_1896"
                x1="27.4515"
                y1="4.43386"
                x2="11.8083"
                y2="-2.66674"
                gradientUnits="userSpaceOnUse"
              >
                <stop stop-color="#99A3FF" />
                <stop offset="1" stop-color="#F6A2D8" />
              </linearGradient>
              <linearGradient
                id="paint2_linear_21_1896"
                x1="18.4534"
                y1="3.06283"
                x2="3.05418"
                y2="18.462"
                gradientUnits="userSpaceOnUse"
              >
                <stop stop-color="white" stop-opacity="0.08" />
                <stop offset="1" stop-color="white" stop-opacity="0.2" />
              </linearGradient>
              <clipPath id="clip0_21_1896">
                <rect width="28" height="28" fill="white" />
              </clipPath>
            </defs>
          </svg>
        </div>
        <Toasty />
        {month === 11 && snowFlakes && snowFlakes}
        <div className="header__version">
          <button
            type="button"
            onClick={toggleDebug}
            className="header__version-number"
          >
            <small>{version}</small>
          </button>
          <Dropdown
            key={channelMenu}
            css="header__channel"
            text={channelName(branch)}
            ariaControls="header-channel-menu"
            ariaLabelled="header-channel"
          >
            <>
              {releaseChannels.map((id) => (
                <li key={id} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    className={
                      id === branch
                        ? 'header__channel-option is-selected'
                        : 'header__channel-option'
                    }
                    onClick={() => {
                      setChannelMenu((menu) => menu + 1);
                      askChannel(id);
                    }}
                  >
                    {channelName(id)}
                  </button>
                </li>
              ))}
            </>
          </Dropdown>
        </div>
        <EmuModal modal={channelModal} />
        <div className="header__accesibility">
          {Object.keys(lngs).map((lng) => (
            <button
              key={lng}
              style={{
                fontWeight: i18n.resolvedLanguage === lng ? 'bold' : 'normal',
              }}
              type="button"
              onClick={() => i18n.changeLanguage(lng)}
              className="header__flag"
            >
              {lngs[lng].nativeName}
            </button>
          ))}
          <BtnSimple
            css="btn-simple--4"
            type="button"
            aria={t('aria.zoomIn')}
            onClick={moreZoom}
          >
            A+
          </BtnSimple>
          <BtnSimple
            css="btn-simple--4"
            type="button"
            aria={t('aria.zoomOut')}
            onClick={lessZoom}
          >
            A-
          </BtnSimple>
        </div>
      </header>

      {title && (
        <h1 className="h2" dangerouslySetInnerHTML={{ __html: title }} />
      )}
    </>
  );
}

HeaderElectron.propTypes = {
  title: PropTypes.string,
  bold: PropTypes.string,
};
HeaderElectron.defaultProps = {
  title: '',
  bold: '',
};

export default HeaderElectron;
