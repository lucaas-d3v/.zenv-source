# ZENV

IDE para celular Android, com um Linux de verdade dentro do app: edita, compila, roda e faz commit sem sair dela.

**[Baixar o APK mais novo](https://github.com/lucaas-d3v/.zenv-source/releases/latest/download/zenv.apk)** · [o site](https://lucaas-d3v.github.io/.zenv-source/) · [todas as versões](https://github.com/lucaas-d3v/.zenv-source/releases)

Precisa de Android 9 ou mais novo, em celular de 64 bits (ARM64). O Linux e as linguagens são baixados de dentro do app, quando você manda instalar.

Este repositório tem as versões prontas e o site, e não o código do app.

## Licença

O ZENV é grátis e de código fechado. Você pode usar inclusive para trabalho, e o código que escreve nele é seu. Não é permitido vender o app nem distribuir versões modificadas. O texto está em [LICENSE](LICENSE).

## PRoot e talloc

O APK leva dois programas de outras pessoas: o [PRoot do Termux](https://github.com/termux/proot) (GPL 2.0 ou posterior), que roda o Linux sem root, e o [talloc](https://talloc.samba.org) (LGPL 3.0 ou posterior), que ele usa. A pasta [`proot`](proot) tem o que compila os dois como eles vão no app: o `compilar.sh` baixa o código original na versão certa, mostra o que muda nele e compila.
