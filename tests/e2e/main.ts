import '../../../../commons/tokens/src/styles/tokens.css';
import { createApp } from 'vue';

import BasicDemo from '../../examples/BasicDemo.vue';
import InlineDemo from '../../examples/InlineDemo.vue';

createApp(BasicDemo).mount('#app');

const inline = document.createElement('div');
inline.id = 'inline';
document.body.appendChild(inline);
createApp(InlineDemo).mount(inline);
