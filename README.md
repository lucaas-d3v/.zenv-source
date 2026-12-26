# ZENV

IDE para celular Android, com um Linux de verdade dentro do app, e para computador com Linux: edita, compila, roda e faz commit sem sair dela.

**[Baixar o APK](https://github.com/lucaas-d3v/.zenv-source/releases/latest/download/zenv.apk)** · **[Baixar para Linux](https://github.com/lucaas-d3v/.zenv-source/releases/latest)** · [o site](https://lucaas-d3v.github.io/.zenv-source/) · [todas as versões](https://github.com/lucaas-d3v/.zenv-source/releases)

No celular, precisa de Android 9 ou mais novo, de 64 bits (ARM64). O Linux e as linguagens são baixados de dentro do app, quando você manda instalar.

No computador, precisa de Linux x86_64 com glibc 2.35 ou mais nova (Ubuntu 22.04, Debian 12, Fedora 36 ou depois deles). Extraia o pacote e rode `./instalar.sh`: ele instala só para você, sem root. `./instalar.sh --remover` tira.

Este repositório tem as versões prontas e o site, e não o código do app.

## Licença

O ZENV é grátis e de código fechado. Você pode usar inclusive para trabalho, e o código que escreve nele é seu. Não é permitido vender o app nem distribuir versões modificadas. O texto está em [LICENSE](LICENSE).

## Privacidade

O ZENV não tem conta, servidor, propaganda nem rastreador. Mostrar no Discord vem desligado, e a [política de privacidade](https://lucaas-d3v.github.io/.zenv-source/privacidade.html) diz o que vai para lá se você ligar.

O Discord Social SDK, que vai no APK, é da Discord Inc. e segue os termos dela.

## PRoot e talloc

O APK leva dois programas de outras pessoas: o [PRoot do Termux](https://github.com/termux/proot) (GPL 2.0 ou posterior), que roda o Linux sem root, e o [talloc](https://talloc.samba.org) (LGPL 3.0 ou posterior), que ele usa. A pasta [`proot`](proot) tem o que compila os dois como eles vão no app: o `compilar.sh` baixa o código original na versão certa, mostra o que muda nele e compila.
