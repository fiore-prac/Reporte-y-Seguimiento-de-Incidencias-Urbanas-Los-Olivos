// FORM
import AutoComplete from 'primevue/autocomplete'
import CascadeSelect from 'primevue/cascadeselect'
import Checkbox from 'primevue/checkbox';
import CheckboxGroup from 'primevue/checkboxgroup';
import ColorPicker from 'primevue/colorpicker'
import DatePicker from 'primevue/datepicker'
import Editor from 'primevue/editor'
import FloatLabel from 'primevue/floatlabel'
import InputIcon from 'primevue/inputicon'
import IconField from 'primevue/iconfield'
import InputGroup from 'primevue/inputgroup'
import InputMask from 'primevue/inputmask'
import InputNumber from 'primevue/inputnumber'
import InputOtp from 'primevue/inputotp'
import InputText from 'primevue/inputtext'
import KeyFilter from 'primevue/keyfilter';
import Knob from 'primevue/knob'
import Listbox from 'primevue/listbox'
import MultiSelect from 'primevue/multiselect'
import Password from 'primevue/password'
import RadioButton from 'primevue/radiobutton'
import Rating from 'primevue/rating'
import Select from 'primevue/select'
import SelectButton from 'primevue/selectbutton'
import Slider from 'primevue/slider'
import Textarea from 'primevue/textarea'
import ToggleButton from 'primevue/togglebutton'
import ToggleSwitch from 'primevue/toggleswitch'
import TreeSelect from 'primevue/treeselect'

// BUTTON
import Button from 'primevue/button'
import SpeedDial from 'primevue/speeddial'
import SplitButton from 'primevue/splitbutton'

// DATA
import DataTable from 'primevue/datatable'
import DataView from 'primevue/dataview'
import OrderList from 'primevue/orderlist'
import OrgChart from 'primevue/organizationchart'
import Paginator from 'primevue/paginator'
import PickList from 'primevue/picklist'
import Timeline from 'primevue/timeline'
import Tree from 'primevue/tree'
import TreeTable from 'primevue/treetable'
import VirtualScroller from 'primevue/virtualscroller'

// PANEL
import Accordion from 'primevue/accordion'
import Card from 'primevue/card'
import Deferred from 'primevue/deferredcontent'
import Divider from 'primevue/divider'
import Fieldset from 'primevue/fieldset'
import Panel from 'primevue/panel'
import ScrollPanel from 'primevue/scrollpanel'
import Splitter from 'primevue/splitter'
import Stepper from 'primevue/stepper'
import Tabs from 'primevue/tabs'
import Toolbar from 'primevue/toolbar'

// OVERLAY
import ConfirmDialog from 'primevue/confirmdialog'
import ConfirmPopup from 'primevue/confirmpopup'
import Dialog from 'primevue/dialog'
import Drawer from 'primevue/drawer'
import DynamicDialog from 'primevue/dynamicdialog'
import Popover from 'primevue/popover'
import Tooltip from 'primevue/tooltip'

// FILE
import FileUpload from 'primevue/fileupload'

// MENU
import Breadcrumb from 'primevue/breadcrumb'
import ContextMenu from 'primevue/contextmenu'
import Dock from 'primevue/dock'
import Menu from 'primevue/menu'
import Menubar from 'primevue/menubar'
import MegaMenu from 'primevue/megamenu'
import PanelMenu from 'primevue/panelmenu'
import TieredMenu from 'primevue/tieredmenu'

// CHART
import Chart from 'primevue/chart'

// MESSAGES
import Message from 'primevue/message'
import Toast from 'primevue/toast'

// MEDIA
import Carousel from 'primevue/carousel'
import Galleria from 'primevue/galleria'
import Image from 'primevue/image'
import ImageCompare from 'primevue/imagecompare'

// MISC
import Avatar from 'primevue/avatar'
import Badge from 'primevue/badge'
import BlockUI from 'primevue/blockui'
import Chip from 'primevue/chip'
import FocusTrap from 'primevue/focustrap'
import Fluid from 'primevue/fluid'
import Inplace from 'primevue/inplace'
import MeterGroup from 'primevue/metergroup'
import ProgressBar from 'primevue/progressbar'
import ProgressSpinner from 'primevue/progressspinner'
import ScrollTop from 'primevue/scrolltop'
import Skeleton from 'primevue/skeleton'
import Ripple from 'primevue/ripple'
import Tag from 'primevue/tag'
import Terminal from 'primevue/terminal'

export default {
    install(app) {
        app.component('AutoComplete', AutoComplete)
        app.component('CascadeSelect', CascadeSelect)
        app.component('Checkbox', Checkbox)
        app.component('CheckboxGroup ', CheckboxGroup)
        app.component('ColorPicker', ColorPicker)
        app.component('DatePicker', DatePicker)
        app.component('Editor', Editor)
        app.component('FloatLabel', FloatLabel)
        app.component('InputIcon', InputIcon)
        app.component('IconField', IconField)
        app.component('InputGroup', InputGroup)
        app.component('InputMask', InputMask)
        app.component('InputNumber', InputNumber)
        app.component('InputOtp', InputOtp)
        app.component('InputText', InputText)
        app.directive('KeyFilter', KeyFilter)
        app.component('Knob', Knob)
        app.component('Listbox', Listbox)
        app.component('MultiSelect', MultiSelect)
        app.component('Password', Password)
        app.component('RadioButton', RadioButton)
        app.component('Rating', Rating)
        app.component('Select', Select)
        app.component('SelectButton', SelectButton)
        app.component('Slider', Slider)
        app.component('Textarea', Textarea)
        app.component('ToggleButton', ToggleButton)
        app.component('ToggleSwitch', ToggleSwitch)
        app.component('TreeSelect', TreeSelect)

        app.component('Button', Button)
        app.component('SpeedDial', SpeedDial)
        app.component('SplitButton', SplitButton)

        app.component('DataTable', DataTable)
        app.component('DataView', DataView)
        app.component('OrderList', OrderList)
        app.component('OrgChart', OrgChart)
        app.component('Paginator', Paginator)
        app.component('PickList', PickList)
        app.component('Timeline', Timeline)
        app.component('Tree', Tree)
        app.component('TreeTable', TreeTable)
        app.component('VirtualScroller', VirtualScroller)

        app.component('Accordion', Accordion)
        app.component('Card', Card)
        app.component('Deferred', Deferred)
        app.component('Divider', Divider)
        app.component('Fieldset', Fieldset)
        app.component('Panel', Panel)
        app.component('ScrollPanel', ScrollPanel)
        app.component('Splitter', Splitter)
        app.component('Stepper', Stepper)
        app.component('Tabs', Tabs)
        app.component('Toolbar', Toolbar)

        app.component('ConfirmDialog', ConfirmDialog)
        app.component('ConfirmPopup', ConfirmPopup)
        app.component('Dialog', Dialog)
        app.component('Drawer', Drawer)
        app.component('DynamicDialog', DynamicDialog)
        app.component('Popover', Popover)

        app.component('FileUpload', FileUpload)

        app.component('Breadcrumb', Breadcrumb)
        app.component('ContextMenu', ContextMenu)
        app.component('Dock', Dock)
        app.component('Menu', Menu)
        app.component('Menubar', Menubar)
        app.component('MegaMenu', MegaMenu)
        app.component('PanelMenu', PanelMenu)
        app.component('TieredMenu', TieredMenu)

        app.component('Chart', Chart)

        app.component('Message', Message)
        app.component('Toast', Toast)

        app.component('Carousel', Carousel)
        app.component('Galleria', Galleria)
        app.component('Image', Image)
        app.component('ImageCompare', ImageCompare)

        app.component('Avatar', Avatar)
        app.component('Badge', Badge)
        app.component('BlockUI', BlockUI)
        app.component('Chip', Chip)
        app.directive('FocusTrap', FocusTrap)
        app.component('Fluid', Fluid)
        app.component('Inplace', Inplace)
        app.component('MeterGroup', MeterGroup)
        app.component('ProgressBar', ProgressBar)
        app.component('ProgressSpinner', ProgressSpinner)
        app.component('ScrollTop', ScrollTop)
        app.component('Skeleton', Skeleton)
        app.directive('ripple', Ripple)
        app.component('Tag', Tag)
        app.component('Terminal', Terminal)

        app.directive('tooltip', Tooltip)
    }
}