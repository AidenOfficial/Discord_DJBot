// FontAwesome(SVG,按需打包):全站图标统一走这里,不再用 emoji / 特殊符号——
// 那些字符在不同系统、字体下长得不一样(有的是彩色 emoji,有的缺字)。
// 模板里写 <Icon icon="heart" />;空心版本写 :icon="['far', 'heart']"。
import { config, library } from '@fortawesome/fontawesome-svg-core'
import {
  faAngleDown, faAngleLeft, faAngleRight, faAngleUp, faArrowRight, faArrowTurnUp, faArrowUpRightFromSquare,
  faBackwardStep, faBars, faChartSimple, faCheck, faCircleQuestion, faCompactDisc, faCopy, faDownload, faEarDeaf,
  faEllipsis, faFileImport, faFileLines, faFloppyDisk, faFolder, faForwardStep, faGear, faGlobe, faHashtag, faHeart,
  faInfinity, faListUl, faLock, faMagnifyingGlass, faMicrophone, faMicrophoneLines, faMicrophoneSlash, faMoon, faMusic,
  faPause, faPen, faPlay, faPlus, faRepeat, faRightFromBracket, faRotateRight, faServer, faShuffle, faSliders, faSun,
  faTag, faThumbtack, faTrashCan, faTriangleExclamation, faUser, faVolumeHigh, faVolumeLow, faVolumeXmark, faXmark,
  faBan, faKeyboard, faLayerGroup, faRotateLeft, faScissors,
} from '@fortawesome/free-solid-svg-icons'
import { faHeart as farHeart } from '@fortawesome/free-regular-svg-icons'

// 样式表在 style.css 里引入(放进 base 层,自己的样式才盖得过它),不要再往 <head> 里动态插一份
config.autoAddCss = false

library.add(
  faAngleDown, faAngleLeft, faAngleRight, faAngleUp, faArrowRight, faArrowTurnUp, faArrowUpRightFromSquare,
  faBackwardStep, faBars, faChartSimple, faCheck, faCircleQuestion, faCompactDisc, faCopy, faDownload, faEarDeaf,
  faEllipsis, faFileImport, faFileLines, faFloppyDisk, faFolder, faForwardStep, faGear, faGlobe, faHashtag, faHeart,
  faInfinity, faListUl, faLock, faMagnifyingGlass, faMicrophone, faMicrophoneLines, faMicrophoneSlash, faMoon, faMusic,
  faPause, faPen, faPlay, faPlus, faRepeat, faRightFromBracket, faRotateRight, faServer, faShuffle, faSliders, faSun,
  faTag, faThumbtack, faTrashCan, faTriangleExclamation, faUser, faVolumeHigh, faVolumeLow, faVolumeXmark, faXmark,
  faBan, faKeyboard, faLayerGroup, faRotateLeft, faScissors,
  farHeart,
)

export { FontAwesomeIcon as Icon } from '@fortawesome/vue-fontawesome'
