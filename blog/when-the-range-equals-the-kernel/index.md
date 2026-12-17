<!-- title: When the range equals the kernel
subtitle: ISI 2020, PMA 2. One picture, one line of algebra, and a matrix you should know by heart.
published: 2026-12-17T04:27:37.317Z
updated: 2026-12-17T04:27:37.317Z -->

# When the range equals the kernel

Here is the problem.

> Let $V$ be a finite dimensional real vector space, and let $T:V\to V$ be a linear map such that $\operatorname{Range}(T)=\operatorname{Ker}(T)$. Which of the following statements is **not necessarily true**?
>
> (a) $T=0$.
> (b) $T^2=0$.
> (c) $0$ is an eigenvalue of $T$.
> (d) All eigenvalues of $T$ are equal to $0$.

## First, draw it

The first thing to do with a statement like $\operatorname{Range}(T)=\operatorname{Ker}(T)$ is to draw it. Draw $V$ on the left and $V$ again on the right, and an arrow $T$ between them.

The kernel lives in the **domain** (the left $V$): it is the set of vectors that $T$ sends to $0$. The range lives in the **codomain** (the right $V$): it is the set of everything $T$ produces. These are two different places, and that is the trick of the problem. The condition says that this part of the right-hand $V$ is the same set as that part of the left-hand $V$. Because $T$ maps $V$ to itself, both are subsets of the same space, so they can be equal.

Now follow a vector. Take any $v\in V$. Then $Tv$ is in the range. But the range is the kernel, so $Tv$ is in the kernel, which means $T$ kills it:
$$T(Tv)=0.$$

## Statement (b): true

We just showed $T^2v=0$ for every $v\in V$. So $T^2$ is the zero map. You could also have guessed this by writing the two sets down: $\operatorname{Ker}(T)=\{v:Tv=0\}$ and $\operatorname{Range}(T)=\{Tv:v\in V\}$, and asking what it means for them to be equal. Applying $T$ once more to a range element lands you in zero.

## Statements (d) and (c): true

Suppose $Tv=\lambda v$ with $v\neq0$. Apply $T$ again:
$$0=T^2v=\lambda^2 v,$$
and since $v\ne0$ we get $\lambda^2=0$, so $\lambda=0$. Every eigenvalue is $0$. This is the same as saying that the polynomial $\lambda^2$ kills $T$, which is the Cayley–Hamilton way of seeing it: the eigenvalues must be roots of any polynomial that $T$ satisfies.

Is $0$ actually an eigenvalue? As long as $V\neq0$, yes. The kernel equals the range, and if the kernel were $\{0\}$ the range would be $\{0\}$ too, which forces $V=\{0\}$ by rank–nullity. So on a non-zero space the kernel is non-zero, and any non-zero vector in it is an eigenvector with eigenvalue $0$.

## Statement (a): not necessarily true

Does $T^2=0$ mean $T=0$? No. Take
$$T=\begin{pmatrix}0&1\\0&0\end{pmatrix}.$$
Then $T^2=0$, so $T\ne0$ and yet $T^2=0$. Check the condition: $T$ sends $(x,y)$ to $(y,0)$, so the range is the line spanned by $e_1$, and the kernel (where $y=0$) is also the line spanned by $e_1$. They are equal, and $T\ne0$.

So the answer is **(a)**.

## What to take from this

The idea behind the counterexample is the **nilpotent matrix**: a matrix with $A^k=0$ for some $k$. By Cayley–Hamilton, all of its eigenvalues are $0$. The upper or lower triangular matrices with zeros on the diagonal are the standard examples, and they are the first place to look when a problem asks whether $T^2=0$ forces $T=0$.

There is one more thing hiding in this problem. By rank–nullity, $\dim V=\dim\operatorname{Ker}(T)+\dim\operatorname{Range}(T)=2\dim\operatorname{Ker}(T)$, so $\dim V$ must be **even**. A condition like $\operatorname{Range}=\operatorname{Ker}$ can only happen in even dimensions.

If you want to learn from this problem, go and read about nilpotent matrices and about triangular matrices, and think about how you can write a general matrix in terms of triangular pieces.

If you want to practise this idea, try this problem and its relatives on [srijitmath.com](https://srijitmath.com/problems/la-24/).
