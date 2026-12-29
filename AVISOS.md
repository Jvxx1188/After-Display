# Avisos e licenças

O After Display usa o trabalho de muita gente. O instalador traz o `uv`, o `ffmpeg` e as bibliotecas do modo VR. Outras dependências são baixadas na instalação.

| Parte | Licença |
|---|---|
| Fonte [Exo 2](https://fonts.google.com/specimen/Exo+2) (textos do app e do site) | OFL-1.1 |
| Modelo [Depth Anything V2 **Small**](https://huggingface.co/depth-anything/Depth-Anything-V2-Small-hf) | Apache-2.0 |
| [Python](https://www.python.org) 3.11 | PSF-2.0 |
| [uv](https://github.com/astral-sh/uv) (baixa e instala as partes) | MIT ou Apache-2.0 |
| [FFmpeg](https://ffmpeg.org) 9.1 Essentials, feito por [gyan.dev](https://www.gyan.dev/ffmpeg/builds/) (um programa à parte, sem alterações) | GPL-3.0 |
| annotated-types | MIT |
| cffi | MIT |
| comtypes | MIT |
| cryptography | Apache-2.0 OR BSD-3-Clause |
| dxcam | MIT |
| glcontext | MIT License |
| glfw | MIT License |
| moderngl | MIT License |
| numpy | BSD-3-Clause AND 0BSD AND MIT AND Zlib AND CC0-1.0 |
| opencv-python | Apache Software License |
| pillow | MIT-CMU |
| pycparser | BSD-3-Clause |
| pydantic | MIT |
| pydantic-core | MIT |
| pyopengl | BSD License |
| pyopenxr | Apache-2.0 |
| ruamel-yaml | MIT License |
| typing-extensions | PSF-2.0 |
| typing-inspection | MIT |
| windows-capture | MIT |
| torch | Apache-2.0 AND Apache-2.0 WITH LLVM-exception AND BSD-2-Clause AND BSD-3-Clause AND BSL-1.0 AND ISC AND MIT AND Zlib |
| annotated-doc | MIT |
| anyio | MIT |
| click | BSD-3-Clause |
| colorama | BSD License |
| filelock | MIT |
| fsspec | BSD-3-Clause |
| h11 | MIT License |
| hf-xet | Apache-2.0 |
| httpcore2 | BSD-3-Clause |
| httpx2 | BSD-3-Clause |
| huggingface-hub | Apache Software License |
| idna | BSD-3-Clause |
| jinja2 | BSD License |
| kernels | Apache-2.0 |
| markdown-it-py | MIT License |
| markupsafe | BSD-3-Clause |
| mdurl | MIT License |
| mpmath | BSD License |
| networkx | BSD-3-Clause |
| packaging | Apache-2.0 OR BSD-2-Clause |
| pygments | BSD-2-Clause |
| pyyaml | MIT License |
| regex | Apache-2.0 AND CNRI-Python |
| rich | MIT License |
| safetensors | Apache Software License |
| setuptools | MIT License |
| shellingham | ISC License (ISCL) |
| sympy | BSD License |
| tokenizers | Apache Software License |
| tomlkit | MIT |
| tqdm | MPL-2.0 AND MIT |
| transformers | Apache 2.0 License |
| truststore | MIT |
| typer | MIT |

O PyTorch inclui bibliotecas da NVIDIA (CUDA, cuDNN), sob a licença da NVIDIA.

O texto da licença do FFmpeg está em `ffmpeg/LICENSE`, e o código-fonte dele em https://ffmpeg.org/download.html e
https://github.com/FFmpeg/FFmpeg. O aplicativo do headset usa o carregador do [OpenXR](https://github.com/KhronosGroup/OpenXR-SDK-Source) (Apache-2.0).

As telas extras usam o [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver) 26.12.3 (MIT, Copyright (c) 2024 Virtual Display), que vai junto sem mudança nenhuma, com a licença em `driver/LICENSE`. Assinatura gratuita por [SignPath.io](https://signpath.io), certificado da [SignPath Foundation](https://signpath.org). Quem já tem o driver [SudoVDA](https://github.com/SudoMaker/SudoVDA) (MIT/CC0), que não vem junto, pode usar ele.

After Display não tem ligação com a Meta, a Valve, a NVIDIA, o Virtual Desktop. As marcas são dos seus donos.

O aplicativo da loja inclui o Meta Platform SDK: Copyright © Meta Platform Technologies, LLC and its affiliates. All rights reserved.

## RIFE (quadros criados por IA)

`desktop3d/frames/rife.py` segue a rede RIFE 4.25, de hzwer (https://github.com/hzwer/Practical-RIFE),
na forma publicada por HolyWu (https://github.com/HolyWu/vs-rife). Licença MIT, dos dois:
Copyright (c) 2021 hzwer; Copyright (c) 2021 HolyWu.
> Permission is hereby granted, free of charge, to any person obtaining a copy
> of this software and associated documentation files (the "Software"), to deal
> in the Software without restriction, including without limitation the rights
> to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
> copies of the Software, and to permit persons to whom the Software is
> furnished to do so, subject to the following conditions:
> 
> The above copyright notice and this permission notice shall be included in all
> copies or substantial portions of the Software.
> 
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
> IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
> FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
> AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
> LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
> OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
> SOFTWARE.

## AMD FidelityFX Super Resolution 1.0 (nitidez das telas)

O filtro de nitidez do aplicativo do Quest segue o RCAS, da AMD (https://github.com/GPUOpen-Effects/FidelityFX-FSR).
Licença MIT, com o mesmo texto acima: Copyright (c) 2021 Advanced Micro Devices, Inc. All rights reserved.

## PawnIO e PawnIO.Modules (temperatura da CPU no headset)

O arquivo PawnIO_setup.exe é o PawnIO 2.2.0 (https://github.com/namazso/PawnIO), Copyright (C) 2026 namazso <admin@namazso.eu>, sob a GNU
General Public License 2 ou posterior, com a exceção dada pelo autor, sem mudanças. É um programa separado, instalado junto com o After Display.
O código-fonte do driver está em https://github.com/namazso/PawnIO (versão 2.2.0). Por três anos, quem recebeu este programa também pode pedir uma cópia dele, sem custo, em support@afterdisplay.com.

Os arquivos AMDFamily17.bin e IntelMSR.bin são de PawnIO.Modules 0.2.12 (https://github.com/namazso/PawnIO.Modules), Copyright (C) 2025
namazso <admin@namazso.eu>, sob a GNU Lesser General Public License 2.1 ou posterior, sem mudanças; o código-fonte está em
https://github.com/namazso/PawnIO.Modules/tree/0.2.12. Os textos das licenças e os arquivos ficam na pasta "sensores" do programa do PC.

## Estimativa de corpo no PC

O modelo neural do PC foi treinado com a base de movimento do CMU Graphics Lab (conversão BVH de Bruce Hahne). O instalador traz as licenças e os avisos do OpenVR, do ONNX Runtime e do DirectML junto ao módulo em `vr-pc/body`. A versão do Quest não contém o modelo ou essas bibliotecas de inferência.

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.


## Controles do tutorial

As malhas e texturas esquerdas do Touch do Quest 2, Touch Plus do Quest 3 e 3S e Touch Pro vêm de [WebXR Input Profiles](https://github.com/immersive-web/webxr-input-profiles/tree/main/packages/assets), pacote `@webxr-input-profiles/assets` 1.0.20. O aplicativo adapta enquadramento, iluminação, tamanho da textura e destaque do botão Y. Marcas identificam o equipamento correspondente. Esses recursos acompanham o app sob a licença abaixo.

MIT License

Copyright (c) 2019 Amazon

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished
to do so, subject to the following conditions:

The above copyright notice and this permission notice (including the next
paragraph) shall be included in all copies or substantial portions of the
Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS
OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF
OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
