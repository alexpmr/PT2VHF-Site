<?php
// Desativado (Alex, 16/12): o bloco "Por estado" saiu da página. O deploy não apaga arquivos, por isso fica este 404.
http_response_code(404);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo '{"erro":"nao_encontrado"}';
